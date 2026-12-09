-- Self mode as a spiral (milestone S1).
-- Seven themes come back in four rounds, one depth deeper each time:
-- Wahrnehmen, Verstehen, Entscheiden, Handeln. Plus an opening question (round 0)
-- and an overall review (round 5). Source: supabase/seed/questions.md.
-- Existing rows are updated by position, ids stay the same. Partner questions keep
-- round/depth null and no impulses.

alter table public.questions
  add column round smallint check (round between 0 and 5),
  add column depth text check (depth in ('Einstieg', 'Wahrnehmen', 'Verstehen', 'Entscheiden', 'Handeln', 'Rückblick')),
  add column impulses text[] not null default '{}'::text[] check (coalesce(array_length(impulses, 1), 0) <= 3);

update public.questions as q
set round = v.round, category = v.theme, depth = v.depth, text = v.text, tip = v.tip, impulses = v.impulses
from (values
  (1, 0, 'Ankommen', 'Einstieg', 'Was wünsche ich mir von diesen Fragen in den nächsten Wochen?',
   'Ein ehrlicher Satz reicht. Du kannst ihn später ändern.',
   array['Was soll sich für mich in vier Wochen leichter anfühlen?', 'Was habe ich bisher ausprobiert, um mir selbst näher zu kommen?', 'Was könnte mich davon abhalten, dranzubleiben?']::text[]),
  (2, 1, 'Wahrnehmen', 'Wahrnehmen', 'Wie geht es mir gerade wirklich, wenn ich ehrlich zu mir bin?',
   'Nimm dir eine Minute, bevor du antwortest. Es gibt keine falsche Antwort.',
   array['Wo im Körper spüre ich das?', 'Wie würde ich es in drei Worten beschreiben?', 'Seit wann geht es mir so?']::text[]),
  (3, 1, 'Bedürfnisse', 'Wahrnehmen', 'Was brauche ich im Moment am meisten?',
   'Bedürfnisse sind zum Beispiel Ruhe, Nähe, Anerkennung, Freiheit oder Sicherheit.',
   array['Was fehlt mir gerade am meisten?', 'Woran merke ich, dass ich es brauche?', 'Wann habe ich es zuletzt nicht vermisst?']::text[]),
  (4, 1, 'Grenzen', 'Wahrnehmen', 'Wo habe ich in letzter Zeit Ja gesagt, obwohl ich Nein meinte?',
   'Beschreibe die Situation ohne Urteil über dich selbst.',
   array['Was habe ich in dem Moment gespürt?', 'Was habe ich befürchtet, falls ich Nein sage?', 'Wie ging es mir danach?']::text[]),
  (5, 1, 'Selbstmitgefühl', 'Wahrnehmen', 'Wie spreche ich mit mir, wenn mir ein Fehler passiert ist?',
   'Achte auf den Ton, nicht nur auf die Worte.',
   array['Welche Sätze sage ich mir dann?', 'Wessen Stimme erkenne ich darin?', 'Wie klingt das im Vergleich dazu, wie ich mit einer Freundin spräche?']::text[]),
  (6, 1, 'Wertschätzung', 'Wahrnehmen', 'Was habe ich diese Woche gut gemacht, auch wenn es niemand bemerkt hat?',
   'Wenn dir nichts einfällt, denke an etwas, das du trotz Widerstand getan hast.',
   array['Was hat es mich gekostet, das zu tun?', 'Was sagt das über mich?', 'Wie fühlt es sich an, es kurz anzuerkennen?']::text[]),
  (7, 1, 'Energie', 'Wahrnehmen', 'Was gibt mir Kraft, und was kostet mich Kraft?',
   'Schreibe von beidem je zwei Dinge auf.',
   array['Bei wem oder wobei fühle ich mich danach leichter?', 'Wann war meine Energie diese Woche am niedrigsten?', 'Was davon war mir vorher nicht bewusst?']::text[]),
  (8, 1, 'Werte', 'Wahrnehmen', 'Was ist mir im Leben wirklich wichtig?',
   'Wähle zwei bis drei Werte, etwa Freiheit, Verbundenheit, Sicherheit oder Wachstum.',
   array['Wofür würde ich auch dann Zeit finden, wenn ich wenig hätte?', 'Wen bewundere ich, und wofür?', 'Was würde ich vermissen, wenn es fehlte?']::text[]),
  (9, 2, 'Wahrnehmen', 'Verstehen', 'Welcher Moment heute hat mein Befinden am meisten beeinflusst, und warum?',
   'Gefühle sind Hinweise, keine Urteile.',
   array['Was war kurz vorher passiert?', 'Was hat dieser Moment mit früheren zu tun?', 'Was wollte mir das Gefühl sagen?']::text[]),
  (10, 2, 'Bedürfnisse', 'Verstehen', 'Welches Bedürfnis von mir bleibt in meinem Alltag oft auf der Strecke, und warum?',
   'Du musst es heute nicht lösen, nur benennen.',
   array['Was oder wer kommt stattdessen zuerst?', 'Was glaube ich, was passiert, wenn ich es mir nehme?', 'Wann habe ich es mir zuletzt gegeben?']::text[]),
  (11, 2, 'Grenzen', 'Verstehen', 'Was lasse ich mir von anderen gefallen, was ich nicht mehr möchte?',
   'Konzentriere dich auf eine konkrete Sache statt auf alles auf einmal.',
   array['Seit wann ist das so?', 'Was hält mich davon ab, es zu ändern?', 'Was würde sich ändern, wenn ich es anspreche?']::text[]),
  (12, 2, 'Selbstmitgefühl', 'Verstehen', 'Welcher Gedanke über mich selbst kehrt immer wieder, und stimmt er wirklich?',
   'Frag dich, ob du das auch einer guten Freundin so sagen würdest.',
   array['Woher kenne ich diesen Gedanken?', 'Was spricht dagegen?', 'Wie fühle ich mich, wenn ich ihn glaube?']::text[]),
  (13, 2, 'Wertschätzung', 'Verstehen', 'Welche Eigenschaft an mir mag ich, und wann zeigt sie sich?',
   'Denke daran, wofür dich andere schon gelobt haben.',
   array['Wann habe ich sie zuletzt bewusst eingesetzt?', 'Wie habe ich sie entwickelt?', 'Wo wünsche ich mir mehr davon?']::text[]),
  (14, 2, 'Energie', 'Verstehen', 'Mit welchen Menschen fühle ich mich nach einem Treffen besser, mit welchen schlechter?',
   'Es geht nicht um Schuld, nur um deine Wahrnehmung.',
   array['Was machen die einen anders als die anderen?', 'Wie viel Zeit bekommt jede Gruppe von mir?', 'Was brauche ich vor oder nach einem anstrengenden Treffen?']::text[]),
  (15, 2, 'Werte', 'Verstehen', 'Lebe ich gerade nach dem, was mir wichtig ist, und wo klafft eine Lücke?',
   'Prüfe zwei bis drei Werte an deiner letzten Woche.',
   array['Wo passt mein Alltag gut zu meinen Werten?', 'Was hält die Lücke offen?', 'Wie fühlt sich die Lücke an?']::text[]),
  (16, 3, 'Wahrnehmen', 'Entscheiden', 'Was möchte ich an meinem Umgang mit meinen Gefühlen verändern?',
   'Wähle etwas, das du selbst beeinflussen kannst.',
   array['Was möchte ich unbedingt beibehalten?', 'Was möchte ich weniger tun?', 'Woran würde ich merken, dass es besser läuft?']::text[]),
  (17, 3, 'Bedürfnisse', 'Entscheiden', 'Wie könnte ich mir mein wichtigstes Bedürfnis öfter erfüllen?',
   'Denke klein: Was geht in zehn Minuten?',
   array['Was wäre die kleinste Version davon?', 'Wen oder was bräuchte ich dafür?', 'Was könnte dazwischenkommen?']::text[]),
  (18, 3, 'Grenzen', 'Entscheiden', 'Wo möchte ich künftig klarer Nein sagen, und wie klingt das?',
   'Übe einen Satz, den du in so einer Situation sagen könntest.',
   array['Wie sage ich es freundlich und deutlich?', 'Welche Reaktion befürchte ich?', 'Was wäre, wenn die Reaktion gut ausfällt?']::text[]),
  (19, 3, 'Selbstmitgefühl', 'Entscheiden', 'Was würde ich einer Freundin sagen, die in meiner Situation steckt?',
   'Sag es dir danach selbst.',
   array['Welche Worte würden ihr guttun?', 'Was hindert mich daran, sie mir selbst zu sagen?', 'Wie klingt es, wenn ich es laut sage?']::text[]),
  (20, 3, 'Wertschätzung', 'Entscheiden', 'Was möchte ich mir ab jetzt öfter zugestehen?',
   'Wähle etwas Konkretes, kein großes Versprechen.',
   array['Wann habe ich mir das zuletzt zugestanden?', 'Was ändert sich für mich, wenn ich es tue?', 'Woran erinnere ich mich dabei?']::text[]),
  (21, 3, 'Energie', 'Entscheiden', 'Was möchte ich in meinem Alltag öfter tun, weil es mir Kraft gibt?',
   'Überlege, was ein kleiner erster Schritt wäre.',
   array['Wann in der Woche hätte es Platz?', 'Was müsste ich dafür lassen?', 'Was habe ich früher gern getan?']::text[]),
  (22, 3, 'Werte', 'Entscheiden', 'Was möchte ich anders machen, damit mein Alltag besser zu meinen Werten passt?',
   'Beschreibe, wie sich dein Alltag anfühlen soll, nicht nur, was du erreichen willst.',
   array['Was wäre der erste sichtbare Unterschied?', 'Wem würde ich davon erzählen?', 'Was müsste ich dafür loslassen?']::text[]),
  (23, 4, 'Wahrnehmen', 'Handeln', 'Wann nehme ich mir diese Woche regelmäßig einen Moment, um bei mir nachzufühlen?',
   'Koppel es an etwas, das du ohnehin tust, zum Beispiel den ersten Kaffee.',
   array['Was wäre der einfachste Auslöser dafür?', 'Wie kurz darf es sein, damit ich es wirklich mache?', 'Woran merke ich nach einer Woche, dass es mir etwas gebracht hat?']::text[]),
  (24, 4, 'Bedürfnisse', 'Handeln', 'Was tue ich diese Woche für mein wichtigstes Bedürfnis, und wann genau?',
   'Wähle einen Tag und eine Uhrzeit, dann ist es verbindlicher.',
   array['Was wäre die kleinste Version davon?', 'Wen oder was brauche ich dafür?', 'Was könnte dazwischenkommen, und was mache ich dann?']::text[]),
  (25, 4, 'Grenzen', 'Handeln', 'Welche Grenze setze ich diese Woche, und wem sage ich das?',
   'Fang mit der leichtesten an. Es muss nicht die größte sein.',
   array['Was genau sage ich, in einem Satz?', 'Wann und wo passt es am besten?', 'Wie gehe ich damit um, wenn die Reaktion schwierig ist?']::text[]),
  (26, 4, 'Selbstmitgefühl', 'Handeln', 'Was sage oder tue ich beim nächsten Fehler anders, damit ich freundlicher mit mir bin?',
   'Ein Satz, den du dir dann sagst, reicht schon.',
   array['Welcher Satz würde mir in dem Moment helfen?', 'Woran erinnere ich mich, wenn es so weit ist?', 'Wen könnte ich um Unterstützung bitten?']::text[]),
  (27, 4, 'Wertschätzung', 'Handeln', 'Wie halte ich fest, was mir gelingt, damit ich es nicht übersehe?',
   'Ein Satz am Abend reicht, auf Papier oder im Handy.',
   array['Wann am Tag ist ein guter Moment dafür?', 'Was zählt für mich als Erfolg, auch wenn es klein ist?', 'Was mache ich, wenn mir nichts einfällt?']::text[]),
  (28, 4, 'Energie', 'Handeln', 'Was plane ich diese Woche fest ein, das mir Kraft gibt?',
   'Trage es in den Kalender ein wie einen Termin.',
   array['Was gibt mir dabei am meisten Kraft?', 'Was müsste ich dafür verschieben?', 'Mache ich es lieber allein oder mit jemandem?']::text[]),
  (29, 4, 'Werte', 'Handeln', 'Welchen ersten Schritt gehe ich in den nächsten sieben Tagen in Richtung dessen, was mir wichtig ist?',
   'So klein, dass du ihn kaum verfehlen kannst.',
   array['Was ist der erste sichtbare Unterschied?', 'Was könnte mich davon abhalten?', 'Wem erzähle ich davon, damit es verbindlicher wird?']::text[]),
  (30, 5, 'Rückblick', 'Rückblick', 'Was hat sich in den letzten Wochen für mich verändert, und was nehme ich mit?',
   'Lies dazu gern deine früheren Antworten durch.',
   array['Welche Antwort hat mich am meisten überrascht?', 'Was fällt mir heute leichter als am Anfang?', 'Was möchte ich in den nächsten Wochen weiterverfolgen?']::text[])
) as v(position, round, theme, depth, text, tip, impulses)
where q.mode = 'self' and q.position = v.position;

-- Per-user random order of the seven themes in each round, chosen once and stored.
create table public.theme_orders (
  user_id uuid not null references auth.users (id) on delete cascade,
  round smallint not null check (round between 1 and 4),
  themes text[] not null,
  created_at timestamptz not null default now(),
  primary key (user_id, round)
);

alter table public.theme_orders enable row level security;

create policy "own theme_orders: select" on public.theme_orders
  for select to authenticated using (user_id = (select auth.uid()));
create policy "own theme_orders: insert" on public.theme_orders
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own theme_orders: delete" on public.theme_orders
  for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, delete on public.theme_orders to authenticated;
