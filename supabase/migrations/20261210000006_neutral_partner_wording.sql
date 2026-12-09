-- Gender-inclusive wording for partner questions and tips:
-- "Partner*in" instead of "Partner", no er/ihn/sein pronouns.

update public.questions as q set text = v.text, tip = v.tip
from (values
  (1,  'Was hat mein*e Partner*in in letzter Zeit getan, das mir gutgetan hat?',
       'Je konkreter, desto besser. Sag es später genau so.'),
  (3,  'Was brauche ich von meiner*m Partner*in, das ich bisher nicht ausgesprochen habe?',
       'Beginne mit Ich-Sätzen: Ich wünsche mir, dass ...'),
  (4,  'Wann habe ich mich meiner*m Partner*in zuletzt besonders nah gefühlt?',
       'Beschreibe die Situation. Was war da anders?'),
  (5,  'Wie könnte mein*e Partner*in die gleiche Situation erlebt haben?',
       'Versuche, die andere Sicht ernsthaft zu denken, auch wenn du sie nicht teilst.'),
  (8,  'Wofür bin ich meiner*m Partner*in dankbar, und habe ich es schon ausgesprochen?',
       'Wenn nicht, überlege, wann ein guter Moment dafür wäre.'),
  (11, 'Was beschäftigt mich gerade, worüber ich mit meiner*m Partner*in noch nicht gesprochen habe?',
       'Überlege, was dich bisher davon abgehalten hat.'),
  (13, 'Was könnte meiner*m Partner*in gerade schwerfallen, ohne dass es ausgesprochen wird?',
       'Betrachte es mit Wohlwollen, nicht mit Verdacht.'),
  (15, 'Welche gemeinsame Sache möchte ich in den nächsten Monaten mit meiner*m Partner*in erleben?',
       'Auch Kleines zählt, etwa ein freier Abend oder ein Ausflug.'),
  (16, 'Welche Eigenschaft an meiner*m Partner*in schätze ich besonders?',
       'Sprich sie in den nächsten Tagen an.'),
  (17, 'Wann fühle ich mich von meiner*m Partner*in wirklich gesehen und gehört?',
       'Beschreibe, was in dem Moment geschehen ist.'),
  (20, 'Was wünscht sich mein*e Partner*in vermutlich von mir?',
       'Frag lieber nach, statt nur zu raten.'),
  (25, 'Was ist mir in unserer Beziehung langfristig wichtig?',
       'Überlege, ob dein*e Partner*in das auch weiß.'),
  (26, 'Wann habe ich mich in unserer Beziehung zuletzt unsicher oder verletzt gefühlt?',
       'Beschreibe, was passiert ist und was du gebraucht hättest, ohne Schuld zuzuweisen.'),
  (27, 'Was würde ich meiner*m Partner*in gern sagen, wenn ich keine Angst vor der Reaktion hätte?',
       'Wenn es eine positive Botschaft ist, sag sie bald.')
) as v(position, text, tip)
where q.mode = 'partner' and q.position = v.position;
