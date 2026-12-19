-- Deepening questions and rounds (milestone V1a, docs/vertiefen.md). No user interface yet.
-- Question texts: supabase/seed/vertiefung.md, taken over unchanged (checked by npm run test:db).

-- ---------------------------------------------------------------------------
-- questions: base questions (the 30 days) and deepening pools
-- ---------------------------------------------------------------------------
-- pool_position: fixed order 1-5 within a theme (self) or category (partner).
-- position stays unique per mode: deepening questions continue after 30.
alter table public.questions
  add column phase text not null default 'basis' check (phase in ('basis', 'vertiefung')),
  add column pool_position smallint check (pool_position between 1 and 5),
  add constraint questions_pool_position_phase check ((phase = 'vertiefung') = (pool_position is not null));

create unique index questions_pool_idx on public.questions (mode, category, pool_position);

-- Until the round flow exists (V1b) the API only shows base questions. The app version that is
-- live when this migration runs reads all questions of a mode and would otherwise mix the
-- deepening questions into the 30 days. V1b opens the policy again in its own migration.
drop policy "questions are readable by everyone" on public.questions;
create policy "base questions are readable by everyone"
  on public.questions for select
  to anon, authenticated
  using (phase = 'basis');

-- Self mode: 7 themes x 5 questions. "[dein Vorsatz]" is replaced when shown (src/lib/deepening.ts).
insert into public.questions (mode, phase, category, pool_position, position, text, tip, impulses) values
  ('self', 'vertiefung', 'Wahrnehmen', 1, 31,
   'Du hattest dir vorgenommen: „[dein Vorsatz]“. Was ist daraus geworden?',
   'Ehrlich sein zählt mehr als Erfolg. Auch „gar nicht“ ist eine Antwort.',
   array['Was hat mir geholfen, dranzubleiben?', 'Was hat mich davon abgehalten?', 'Was würde ich beim nächsten Mal anders machen?']),
  ('self', 'vertiefung', 'Wahrnehmen', 2, 32,
   'Welches Gefühl übergehe ich im Alltag am häufigsten, und was passiert, wenn ich es ernst nehme?',
   'Nimm ein Gefühl, nicht alle.',
   array['Wann habe ich es zuletzt übergangen?', 'Was befürchte ich, wenn ich es ernst nehme?', 'Wie würde eine vertraute Person darauf reagieren?']),
  ('self', 'vertiefung', 'Wahrnehmen', 3, 33,
   'Wie verändert sich mein Befinden im Lauf einer Woche, und was fällt mir an den schwächeren Tagen auf?',
   'Achte auf Zeiten und Situationen, nicht auf Schuld.',
   array['An welchem Tag ging es mir am besten, und was war anders?', 'Was haben die schwächeren Tage gemeinsam?', 'Was könnte ich an einem schwächeren Tag für mich tun?']),
  ('self', 'vertiefung', 'Wahrnehmen', 4, 34,
   'Wie zeige ich anderen, wie es mir geht, und was bleibt für sie unsichtbar?',
   'Es geht nur um deine Wahrnehmung.',
   array['Wer sieht, wie es mir wirklich geht?', 'Was sage ich, wenn jemand fragt, wie es mir geht?', 'Was würde ich gern zeigen, traue mich aber nicht?']),
  ('self', 'vertiefung', 'Wahrnehmen', 5, 35,
   'Was hilft mir in einem schweren Moment, mich wieder zu sammeln, und woran erinnere ich mich dann?',
   'Etwas, das in einer Minute geht, reicht.',
   array['Was hat mir früher in schweren Momenten geholfen?', 'Wo bin ich dann am liebsten?', 'Wen oder was könnte ich dazuholen?']),
  ('self', 'vertiefung', 'Bedürfnisse', 1, 36,
   'Du hattest dir vorgenommen: „[dein Vorsatz]“. Was ist daraus geworden?',
   'Auch kleine Schritte zählen.',
   array['Was war der kleinste Schritt, den ich geschafft habe?', 'Was hat gefehlt, damit es gelingt?', 'Was nehme ich davon mit?']),
  ('self', 'vertiefung', 'Bedürfnisse', 2, 37,
   'Welches Bedürfnis steckt bei mir oft hinter Ärger oder Müdigkeit?',
   'Frag dich beim nächsten Mal: „Was fehlt mir gerade?“',
   array['Wann war ich zuletzt gereizt, und was fehlte mir da?', 'Was hätte ich in dem Moment gebraucht?', 'Wie sage ich das, ohne jemanden zu beschuldigen?']),
  ('self', 'vertiefung', 'Bedürfnisse', 3, 38,
   'Was hat mir diese Woche gefehlt, und was habe ich stattdessen getan?',
   'Nenne eine konkrete Situation.',
   array['Was fehlte mir am meisten?', 'Was habe ich stattdessen getan, und was hat es mir gebracht?', 'Was wäre eine kleine Alternative gewesen?']),
  ('self', 'vertiefung', 'Bedürfnisse', 4, 39,
   'Wen kann ich um etwas bitten, und wen noch nicht? Was macht den Unterschied?',
   'Nimm eine Person, nicht alle.',
   array['Wie fühlt es sich an, jemanden um etwas zu bitten?', 'Welche Bitte schiebe ich schon lange auf?', 'Was würde ich einer Freundin raten?']),
  ('self', 'vertiefung', 'Bedürfnisse', 5, 40,
   'Woran merke ich früh, dass ein Bedürfnis zu kurz kommt?',
   'Achte auf Körper, Laune und Gedanken.',
   array['Welches Zeichen kenne ich bei mir schon?', 'Wie erinnere ich mich daran?', 'Wer könnte mich darauf hinweisen?']),
  ('self', 'vertiefung', 'Grenzen', 1, 41,
   'Du hattest dir vorgenommen: „[dein Vorsatz]“. Was ist daraus geworden?',
   'Wenn es nicht geklappt hat: Was hat es schwer gemacht?',
   array['Was habe ich konkret gesagt oder getan?', 'Wie hat die andere Person reagiert?', 'Wie ging es mir danach?']),
  ('self', 'vertiefung', 'Grenzen', 2, 42,
   'Bei wem oder in welcher Situation fällt mir Nein am schwersten, und was steht für mich auf dem Spiel?',
   'Hinter dem Nein steckt oft eine Sorge. Benenne sie.',
   array['Was befürchte ich in diesem Moment?', 'Wie wahrscheinlich ist das Schlimmste, das ich mir vorstelle?', 'Was würde mir helfen, es trotzdem zu sagen?']),
  ('self', 'vertiefung', 'Grenzen', 3, 43,
   'Welche Grenze habe ich schon gesetzt, die gut ausgegangen ist, und was hat dabei geholfen?',
   'Auch ein kleiner Erfolg hilft als Vorbild.',
   array['Was habe ich gesagt?', 'Was hat mir den Mut gegeben?', 'Wie kann ich das wiederholen?']),
  ('self', 'vertiefung', 'Grenzen', 4, 44,
   'Wie reagiere ich, wenn jemand meine Grenze übergeht?',
   'Beschreibe, was du tust, nicht, was du tun solltest.',
   array['Was passiert dann in meinem Körper?', 'Was möchte ich in dem Moment sagen?', 'Was brauche ich danach?']),
  ('self', 'vertiefung', 'Grenzen', 5, 45,
   'Welche Grenze gilt für mich selbst, zum Beispiel bei Zusagen, Arbeit oder Handy, und halte ich sie ein?',
   'Wähle einen Bereich, der dir wichtig ist.',
   array['Wo sage ich zu mir selbst Ja, obwohl es mir nicht guttut?', 'Was würde mir eine feste Regel erleichtern?', 'Wer könnte mich dabei unterstützen?']),
  ('self', 'vertiefung', 'Selbstmitgefühl', 1, 46,
   'Du hattest dir vorgenommen: „[dein Vorsatz]“. Was ist daraus geworden?',
   'Auch hier: freundlich zu dir bleiben.',
   array['Was habe ich diesmal anders gemacht?', 'Wie habe ich mit mir gesprochen?', 'Was möchte ich beibehalten?']),
  ('self', 'vertiefung', 'Selbstmitgefühl', 2, 47,
   'In welchen Situationen bin ich besonders streng mit mir, und was soll diese Strenge schützen?',
   'Strenge hat oft eine gute Absicht.',
   array['Wann hat mir diese Strenge geholfen?', 'Was würde passieren, wenn ich etwas milder wäre?', 'Wie würde eine liebevolle Stimme es sagen?']),
  ('self', 'vertiefung', 'Selbstmitgefühl', 3, 48,
   'Was tue ich, wenn es mir schlecht geht, und was davon tut mir wirklich gut?',
   'Unterscheide Ablenkung von Trost.',
   array['Was hilft mir kurz, was hilft mir länger?', 'Was tue ich, obwohl es mir danach schlechter geht?', 'Was wäre eine freundliche Alternative?']),
  ('self', 'vertiefung', 'Selbstmitgefühl', 4, 49,
   'Was ändert sich, wenn ich einen Fehler als etwas sehe, das allen Menschen passiert?',
   'Denke an jemanden, den du magst.',
   array['Wer hat Ähnliches schon erlebt?', 'Wie würde ich es bei einer Freundin sehen?', 'Was ändert sich, wenn ich nicht allein damit bin?']),
  ('self', 'vertiefung', 'Selbstmitgefühl', 5, 50,
   'Welcher freundliche Satz soll in schweren Momenten für mich bereitstehen, und wo halte ich ihn fest?',
   'Auf dem Handy oder auf einem Zettel.',
   array['Welche Worte würden mir wirklich guttun?', 'Wo sehe ich sie in schweren Momenten?', 'Wie klingt der Satz, wenn ich ihn laut sage?']),
  ('self', 'vertiefung', 'Wertschätzung', 1, 51,
   'Du hattest dir vorgenommen: „[dein Vorsatz]“. Was ist daraus geworden?',
   'Schau, was sich gezeigt hat, nicht nur, was fehlt.',
   array['Was habe ich bemerkt, das ich sonst übersehen hätte?', 'Wie fühlt sich das an?', 'Was möchte ich davon behalten?']),
  ('self', 'vertiefung', 'Wertschätzung', 2, 52,
   'Wann fällt es mir schwer, Lob oder Dank anzunehmen, und was antworte ich dann?',
   'Probiere ein einfaches „Danke“ aus.',
   array['Was denke ich in dem Moment, wenn mich jemand lobt?', 'Was würde ich einer Freundin antworten?', 'Wie kann ich ein einfaches „Danke“ üben?']),
  ('self', 'vertiefung', 'Wertschätzung', 3, 53,
   'Was gelingt mir inzwischen besser als vor einigen Wochen?',
   'Es darf etwas Kleines sein.',
   array['Woran merke ich die Veränderung?', 'Was habe ich dafür getan?', 'Wer hat es bemerkt?']),
  ('self', 'vertiefung', 'Wertschätzung', 4, 54,
   'Wem möchte ich danken, weil er oder sie mich unterstützt hat, und wie sage ich es?',
   'Ein Satz genügt.',
   array['Was hat mir diese Person gegeben?', 'Wie könnte ich es sagen, schreiben oder zeigen?', 'Wann wäre ein guter Moment?']),
  ('self', 'vertiefung', 'Wertschätzung', 5, 55,
   'Was gehört in meine persönliche Sammlung von Dingen, auf die ich stolz bin?',
   'Halte sie an einem Ort fest.',
   array['Was gehört auf die Liste, auch wenn es klein ist?', 'Wo bewahre ich sie auf?', 'Wann schaue ich sie mir an?']),
  ('self', 'vertiefung', 'Energie', 1, 56,
   'Du hattest dir vorgenommen: „[dein Vorsatz]“. Was ist daraus geworden?',
   'Schau auch, wie es sich auf deine Kraft ausgewirkt hat.',
   array['Wie hat sich das auf meine Kraft ausgewirkt?', 'Was war anstrengender als gedacht?', 'Was war leichter als gedacht?']),
  ('self', 'vertiefung', 'Energie', 2, 57,
   'Was nimmt mir regelmäßig Energie, ohne dass ich es wirklich entschieden habe?',
   'Denke an Gewohnheiten, nicht an Menschen.',
   array['Was davon habe ich nie bewusst entschieden?', 'Was würde ich vermissen, wenn es wegfiele?', 'Was könnte ich ändern?']),
  ('self', 'vertiefung', 'Energie', 3, 58,
   'Wie sieht ein Tag aus, der mir Kraft gibt, und was davon fehlt in meiner Woche?',
   'Beschreibe den Tag konkret.',
   array['Was gehört unbedingt zu so einem Tag?', 'Wie viel davon ist in meiner Woche Realität?', 'Was wäre ein erster kleiner Schritt?']),
  ('self', 'vertiefung', 'Energie', 4, 59,
   'Wo kann ich etwas abgeben, verschieben oder weglassen, ohne dass es mir schadet?',
   'Eine Sache reicht.',
   array['Was erwartet niemand wirklich von mir?', 'Was könnte jemand anderes übernehmen?', 'Was passiert, wenn ich es einmal weglasse?']),
  ('self', 'vertiefung', 'Energie', 5, 60,
   'Woran merke ich früh, dass meine Kraft knapp wird, und was tue ich dann?',
   'Frühe Zeichen sind leichter zu beachten als späte.',
   array['Woran merke ich es zuerst: Körper, Laune oder Gedanken?', 'Was hilft mir dann schnell?', 'Wen kann ich einweihen?']),
  ('self', 'vertiefung', 'Werte', 1, 61,
   'Du hattest dir vorgenommen: „[dein Vorsatz]“. Was ist daraus geworden?',
   'Passt der Schritt noch zu dem, was dir wichtig ist?',
   array['Wie passt dieser Schritt zu dem, was mir wichtig ist?', 'Was ist mir dabei klar geworden?', 'Was möchte ich anpassen?']),
  ('self', 'vertiefung', 'Werte', 2, 62,
   'Wo geraten zwei meiner Werte in Konflikt, und was ist mir dann wichtiger?',
   'Beides darf wichtig sein. Wähle für diese Situation.',
   array['Welche beiden Werte stehen sich gegenüber?', 'Was spricht in diesem Fall für jeden?', 'Wie würde ich in einem Jahr entscheiden?']),
  ('self', 'vertiefung', 'Werte', 3, 63,
   'Welche Entscheidung der letzten Wochen hat meinen Werten entsprochen, und welche nicht?',
   'Ohne Urteil über dich.',
   array['Woran habe ich es gemerkt?', 'Was hat die Entscheidung beeinflusst?', 'Was würde ich beim nächsten Mal anders machen?']),
  ('self', 'vertiefung', 'Werte', 4, 64,
   'Woran erkennen andere, was mir wichtig ist?',
   'Frag dich, was sie bei dir sehen.',
   array['Was würde eine vertraute Person über meine Werte sagen?', 'Wo zeige ich sie im Alltag?', 'Wo verstecke ich sie?']),
  ('self', 'vertiefung', 'Werte', 5, 65,
   'Wie soll mein Leben in einem Jahr besser zu meinen Werten passen, und was ist der erste Schritt?',
   'So klein, dass du ihn kaum verfehlen kannst.',
   array['Wie sieht mein Alltag aus, wenn es besser passt?', 'Was müsste ich dafür lassen?', 'Wer könnte mich dabei begleiten?']);

-- Partner mode: 10 categories x 5 questions, no impulses.
insert into public.questions (mode, phase, category, pool_position, position, text, tip, impulses) values
  ('partner', 'vertiefung', 'Wertschätzung', 1, 31,
   'Was hat sich bei uns in der Wertschätzung zuletzt verändert, und was habe ich dazu beigetragen?',
   'Auch Kleines zählt.',
   '{}'),
  ('partner', 'vertiefung', 'Wertschätzung', 2, 32,
   'Wann fällt es mir schwer, meiner*m Partner*in etwas Anerkennendes zu sagen, und was hält mich zurück?',
   'Sei ehrlich zu dir, ohne dich zu verurteilen.',
   '{}'),
  ('partner', 'vertiefung', 'Wertschätzung', 3, 33,
   'Was nehme ich diese Woche an meiner*m Partner*in wahr, das ich sonst übersehe?',
   'Beobachte, bevor du bewertest.',
   '{}'),
  ('partner', 'vertiefung', 'Wertschätzung', 4, 34,
   'Wie zeige ich Wertschätzung, und wie kommt sie vermutlich an?',
   'Menschen erleben Anerkennung unterschiedlich. Du kannst nachfragen.',
   '{}'),
  ('partner', 'vertiefung', 'Wertschätzung', 5, 35,
   'Welche kleine Geste möchte ich zu einer Gewohnheit machen?',
   'Etwas, das in zwei Minuten geht.',
   '{}'),
  ('partner', 'vertiefung', 'Alltag', 1, 36,
   'Was hat sich in unserem gemeinsamen Alltag zuletzt verändert, und was ist gleich geblieben?',
   'Nenne ein konkretes Beispiel.',
   '{}'),
  ('partner', 'vertiefung', 'Alltag', 2, 37,
   'Welche Alltagssituation sorgt bei uns immer wieder für Spannung, und was steckt für mich dahinter?',
   'Beschreibe die Situation, nicht die Person.',
   '{}'),
  ('partner', 'vertiefung', 'Alltag', 3, 38,
   'Wie sieht ein guter gemeinsamer Tag für mich aus, und wie viel davon haben wir?',
   'Beschreibe den Tag konkret.',
   '{}'),
  ('partner', 'vertiefung', 'Alltag', 4, 39,
   'Was könnte ich im Alltag anders machen, damit es für uns beide leichter wird?',
   'Etwas, das du selbst in der Hand hast.',
   '{}'),
  ('partner', 'vertiefung', 'Alltag', 5, 40,
   'Welche feste Routine würde uns guttun, und wie könnte ich sie vorschlagen?',
   'Formuliere es als Angebot, nicht als Forderung.',
   '{}'),
  ('partner', 'vertiefung', 'Bedürfnisse', 1, 41,
   'Welches Bedürfnis habe ich zuletzt ausgesprochen oder erfüllt bekommen, und was ist noch offen?',
   'Auch ein erster Satz zählt.',
   '{}'),
  ('partner', 'vertiefung', 'Bedürfnisse', 2, 42,
   'Was hält mich davon ab, ein Bedürfnis auszusprechen?',
   'Oft steckt eine Sorge vor der Reaktion dahinter.',
   '{}'),
  ('partner', 'vertiefung', 'Bedürfnisse', 3, 43,
   'Wann bleibt ein Bedürfnis von mir in unserer Beziehung am häufigsten unerfüllt?',
   'Suche ein Muster, keine Schuldige oder keinen Schuldigen.',
   '{}'),
  ('partner', 'vertiefung', 'Bedürfnisse', 4, 44,
   'Wie könnte ich ein Bedürfnis als Wunsch formulieren, den mein*e Partner*in gut hören kann?',
   'Beginne mit „Ich wünsche mir …“.',
   '{}'),
  ('partner', 'vertiefung', 'Bedürfnisse', 5, 45,
   'Was kann ich selbst für dieses Bedürfnis tun, unabhängig von der Reaktion?',
   'Eine kleine Handlung genügt.',
   '{}'),
  ('partner', 'vertiefung', 'Nähe', 1, 46,
   'Was hat sich bei Nähe und Verbundenheit zwischen uns zuletzt verändert?',
   'Beschreibe, woran du es merkst.',
   '{}'),
  ('partner', 'vertiefung', 'Nähe', 2, 47,
   'Was schiebt sich bei uns oft zwischen Nähe und Alltag?',
   'Es muss nichts Schlimmes sein.',
   '{}'),
  ('partner', 'vertiefung', 'Nähe', 3, 48,
   'In welchen Momenten dieser Woche habe ich mich verbunden gefühlt, und was war da anders?',
   'Auch ein kurzer Moment zählt.',
   '{}'),
  ('partner', 'vertiefung', 'Nähe', 4, 49,
   'Wie zeige ich Nähe, und was wünsche ich mir von meiner*m Partner*in?',
   'Menschen erleben Nähe unterschiedlich.',
   '{}'),
  ('partner', 'vertiefung', 'Nähe', 5, 50,
   'Welche kleine Gewohnheit würde unsere Verbindung stärken, und wann fange ich an?',
   'Wähle etwas, das ihr beide leicht umsetzen könnt.',
   '{}'),
  ('partner', 'vertiefung', 'Perspektive', 1, 51,
   'Was habe ich zuletzt über die Sicht meiner*s Partner*in verstanden?',
   'Auch ein kleiner Perspektivwechsel zählt.',
   '{}'),
  ('partner', 'vertiefung', 'Perspektive', 2, 52,
   'In welcher Situation fällt es mir schwer, die andere Sicht zu verstehen, und warum?',
   'Verstehen heißt nicht zustimmen.',
   '{}'),
  ('partner', 'vertiefung', 'Perspektive', 3, 53,
   'Was beobachte ich diese Woche an meiner*m Partner*in, das ich auch anders deuten könnte?',
   'Suche eine zweite, wohlwollende Erklärung.',
   '{}'),
  ('partner', 'vertiefung', 'Perspektive', 4, 54,
   'Wie könnte ich nachfragen, statt zu vermuten?',
   'Eine offene Frage, zum Beispiel „Wie war das für dich?“',
   '{}'),
  ('partner', 'vertiefung', 'Perspektive', 5, 55,
   'Wie erinnere ich mich in schwierigen Momenten an die andere Sicht?',
   'Ein Satz, den du dir sagst, reicht.',
   '{}'),
  ('partner', 'vertiefung', 'Konflikt', 1, 56,
   'Was hat sich in unserem Umgang mit Streit zuletzt verändert?',
   'Auch kleine Unterschiede zählen.',
   '{}'),
  ('partner', 'vertiefung', 'Konflikt', 2, 57,
   'Was ist mein Anteil an dem Muster, das sich bei uns wiederholt?',
   'Es geht nicht um Schuld, nur um deinen Beitrag.',
   '{}'),
  ('partner', 'vertiefung', 'Konflikt', 3, 58,
   'Woran merke ich früh, dass ein Streit kommt, und was tue ich dann?',
   'Achte auf Körper und Gedanken.',
   '{}'),
  ('partner', 'vertiefung', 'Konflikt', 4, 59,
   'Was würde ich in einem Streit gern anders sagen, und wie klingt das als Ich-Satz?',
   '„Ich fühle mich …, weil …“',
   '{}'),
  ('partner', 'vertiefung', 'Konflikt', 5, 60,
   'Was brauche ich, um nach einem Streit wieder zueinanderzufinden?',
   'Sag es, wenn die Lage ruhig ist.',
   '{}'),
  ('partner', 'vertiefung', 'Zukunft', 1, 61,
   'Was von dem, was ich mir für uns wünsche, ist inzwischen passiert, und was ist offen?',
   'Würdige, was schon geschehen ist.',
   '{}'),
  ('partner', 'vertiefung', 'Zukunft', 2, 62,
   'Was hält uns davon ab, das zu verwirklichen, was ich mir gemeinsam wünsche?',
   'Nenne äußere und innere Gründe.',
   '{}'),
  ('partner', 'vertiefung', 'Zukunft', 3, 63,
   'Was würde ich in den nächsten drei Monaten gern mit meiner*m Partner*in planen oder entscheiden?',
   'Wähle eine Sache.',
   '{}'),
  ('partner', 'vertiefung', 'Zukunft', 4, 64,
   'Wie könnte ich meine Wünsche für uns als Angebot formulieren statt als Forderung?',
   '„Ich würde gern … Wie siehst du das?“',
   '{}'),
  ('partner', 'vertiefung', 'Zukunft', 5, 65,
   'Welcher erste Schritt in diese Richtung liegt in meiner Hand?',
   'So klein, dass du ihn kaum verfehlen kannst.',
   '{}'),
  ('partner', 'vertiefung', 'Grenzen', 1, 66,
   'Was hat sich bei Raum und Rücksicht in unserer Beziehung zuletzt verändert?',
   'Beschreibe, woran du es merkst.',
   '{}'),
  ('partner', 'vertiefung', 'Grenzen', 2, 67,
   'Wo setze ich in der Beziehung eine Grenze nicht, obwohl sie mir wichtig wäre, und warum?',
   'Hinter dem Schweigen steckt oft eine Sorge.',
   '{}'),
  ('partner', 'vertiefung', 'Grenzen', 3, 68,
   'Wann habe ich diese Woche etwas mitgemacht, das ich eigentlich nicht wollte?',
   'Beschreibe die Situation ohne Urteil über dich.',
   '{}'),
  ('partner', 'vertiefung', 'Grenzen', 4, 69,
   'Wie könnte ich eine Grenze als Wunsch formulieren, den mein*e Partner*in gut hören kann?',
   'Sage, was du brauchst, nicht, was der andere falsch macht.',
   '{}'),
  ('partner', 'vertiefung', 'Grenzen', 5, 70,
   'Wie gehe ich damit um, wenn meine Grenze nicht gleich akzeptiert wird?',
   'Überlege vorher, was du dann sagst oder tust.',
   '{}'),
  ('partner', 'vertiefung', 'Gefühle', 1, 71,
   'Was hat sich bei meinen Gefühlen in der Beziehung zuletzt verändert?',
   'Auch kleine Unterschiede zählen.',
   '{}'),
  ('partner', 'vertiefung', 'Gefühle', 2, 72,
   'Welches Gefühl verberge ich vor meiner*m Partner*in am häufigsten, und was soll es schützen?',
   'Du musst es nicht sofort teilen.',
   '{}'),
  ('partner', 'vertiefung', 'Gefühle', 3, 73,
   'Wann war ich diese Woche in unserer Beziehung berührt, gereizt oder traurig, und was ging voraus?',
   'Beschreibe nur, was passiert ist.',
   '{}'),
  ('partner', 'vertiefung', 'Gefühle', 4, 74,
   'Wie könnte ich ein Gefühl mitteilen, ohne dass es wie ein Vorwurf klingt?',
   'Beginne mit „Ich fühle …“.',
   '{}'),
  ('partner', 'vertiefung', 'Gefühle', 5, 75,
   'Was hilft mir, mit schwierigen Gefühlen in der Beziehung gut umzugehen?',
   'Etwas, das du allein tun kannst.',
   '{}'),
  ('partner', 'vertiefung', 'Vergangenheit', 1, 76,
   'Was hat sich in meinem Blick auf unsere gemeinsame Geschichte verändert?',
   'Nimm dir einen ruhigen Moment dafür.',
   '{}'),
  ('partner', 'vertiefung', 'Vergangenheit', 2, 77,
   'Welche frühere Erfahrung wirkt heute noch in unserer Beziehung nach?',
   'Du musst nichts öffnen, was dich gerade überfordert. Hilfe findest du auf der Hilfeseite.',
   '{}'),
  ('partner', 'vertiefung', 'Vergangenheit', 3, 78,
   'Was von dem, was uns früher stark gemacht hat, ist heute noch da?',
   'Denke an eine Zeit, die ihr gemeinsam gemeistert habt.',
   '{}'),
  ('partner', 'vertiefung', 'Vergangenheit', 4, 79,
   'Was möchte ich aus der Vergangenheit anerkennen oder klären, und wie könnte ich es ansprechen?',
   'Wähle einen ruhigen Zeitpunkt.',
   '{}'),
  ('partner', 'vertiefung', 'Vergangenheit', 5, 80,
   'Was möchte ich aus unserer Geschichte mitnehmen, und was darf ich loslassen?',
   'Beides darf nebeneinander bestehen.',
   '{}');

-- ---------------------------------------------------------------------------
-- deepening_rounds: one row per round ("Staffel") of up to 7 questions
-- ---------------------------------------------------------------------------
create table public.deepening_rounds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mode public.relationship_mode not null,
  number int not null check (number >= 1),
  -- hakt: where it is still stuck, alle: all themes evenly, wahl: own choice
  path text not null check (path in ('hakt', 'alle', 'wahl')),
  themes text[] not null check (cardinality(themes) >= 1),
  -- the planned questions in order, fixed when the round starts
  question_ids bigint[] not null check (cardinality(question_ids) between 1 and 7),
  started_at timestamptz not null default now(),
  completed_at timestamptz check (completed_at >= started_at),
  unique (user_id, mode, number),
  unique (id, user_id)
);

-- At most one running round per user and mode.
create unique index deepening_rounds_one_open_idx on public.deepening_rounds (user_id, mode)
  where completed_at is null;

alter table public.deepening_rounds enable row level security;

create policy "own deepening_rounds: select" on public.deepening_rounds
  for select to authenticated using (user_id = (select auth.uid()));
create policy "own deepening_rounds: insert" on public.deepening_rounds
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own deepening_rounds: update" on public.deepening_rounds
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own deepening_rounds: delete" on public.deepening_rounds
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.deepening_rounds from anon;
grant select, insert, update, delete on public.deepening_rounds to authenticated;

-- Which round a shown question belongs to (null = base question). The key includes user_id,
-- so nobody can attach a question to somebody else's round.
alter table public.user_questions
  add column deepening_round_id uuid,
  add constraint user_questions_deepening_round_fk
    foreign key (deepening_round_id, user_id) references public.deepening_rounds (id, user_id)
    on delete set null (deepening_round_id);

create index user_questions_deepening_round_idx on public.user_questions (deepening_round_id);

-- ---------------------------------------------------------------------------
-- Reminders: a question counts as waiting if a base question has not been shown yet or the running
-- round still has one. Otherwise everybody who finished the 30 days would be reminded for nothing.
-- Only has_fresh differs from 20261216000011_reminders.sql. Grants stay as they are.
-- ---------------------------------------------------------------------------
create or replace function public.question_waiting_today(p_user uuid, p_mode public.relationship_mode, p_rhythm public.rhythm)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  with h as (
    select uq.question_id, uq.status, uq.shown_at, uq.answered_at, uq.skip_count, uq.return_after
    from public.user_questions uq
    join public.questions q on q.id = uq.question_id
    where uq.user_id = p_user and q.mode = p_mode
  ),
  answered as (
    select (coalesce(answered_at, shown_at) at time zone 'Europe/Berlin') as at
    from h where status = 'answered'
  ),
  facts as (
    select
      (now() at time zone 'Europe/Berlin')::date as today,
      exists (select 1 from h where status = 'open') as has_open,
      exists (
        select 1 from h
        where status = 'skipped' and skip_count <= 2 and return_after is not null and return_after <= now()
      ) as has_return,
      (
        exists (
          select 1 from public.questions q
          where q.mode = p_mode and q.phase = 'basis' and q.id not in (select question_id from h)
        )
        or exists (
          select 1 from public.deepening_rounds r
          cross join lateral unnest(r.question_ids) as planned (question_id)
          where r.user_id = p_user and r.mode = p_mode and r.completed_at is null
            and planned.question_id not in (select question_id from h)
        )
      ) as has_fresh,
      (select max(at)::date from answered) as last_day,
      (select count(*) from answered
        where date_trunc('week', at) = date_trunc('week', now() at time zone 'Europe/Berlin')) as this_week
  )
  select has_open or (
    (has_return or has_fresh) and (
      last_day is null or case p_rhythm
        when 'daily' then today - last_day >= 1
        when 'every_2_days' then today - last_day >= 2
        when 'three_per_week' then today - last_day >= 2 and this_week < 3
        when 'weekly' then today - last_day >= 7
      end
    )
  )
  from facts;
$$;
