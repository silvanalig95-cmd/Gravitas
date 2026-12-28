# The prompts of the style search

Written by `Run-StyleSearch.ps1 -PromptsOnly` from subjects.json and styles.json. Do not edit: change those files and write it again.

A style that names a LoRA is painted only with the models it names one for, and the trigger words of the LoRA are set before each prompt: the prompts of such a style stand here as they are sent. After the prompts of a style come its LoRA variants, if it has any: the same prompts, painted with a ready-made LoRA; they are listed in short. prompts.csv holds every prompt in full, one row for each model where a LoRA is named.

## Backlit shadow play (`shadow-play`)

Negative, for models that take one: detail inside the figure, shading, grey tones, realistic lighting, 3d render, photograph, white outline, clip art, cartoon, cute, comic, text, letters, border, frame, watermark, signature

**strike** (card, 1024 x 1024, seed 1101)

> A shadow-play picture in the manner of shadow-puppet theatre and of cut-paper silhouette films: everything in it is a flat, solid black silhouette with crisp cut edges, set against a glowing ground of one colour, deep blood red, which is brightest behind the subject and darkens towards the corners, like a lamp behind a coloured screen. The picture shows one thing only: a plain longsword, point up. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. There is no detail inside the black shapes except one or two small accents in pale gold: an eye, the edge of a blade, a flame. The lower part of the picture sinks into solid black, so that feet and ground merge. Flat and graphic: no shading, no modelling, no white outlines.

**raised-shield** (card, 1024 x 1024, seed 1102)

> A shadow-play picture in the manner of shadow-puppet theatre and of cut-paper silhouette films: everything in it is a flat, solid black silhouette with crisp cut edges, set against a glowing ground of one colour, cold steel blue, which is brightest behind the subject and darkens towards the corners, like a lamp behind a coloured screen. The picture shows one thing only: a battered heater shield facing the viewer, with the stump of a broken arrow standing in it. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. There is no detail inside the black shapes except one or two small accents in pale gold: an eye, the edge of a blade, a flame. The lower part of the picture sinks into solid black, so that feet and ground merge. Flat and graphic: no shading, no modelling, no white outlines.

**curse** (card, 1024 x 1024, seed 1103)

> A shadow-play picture in the manner of shadow-puppet theatre and of cut-paper silhouette films: everything in it is a flat, solid black silhouette with crisp cut edges, set against a glowing ground of one colour, sickly violet, which is brightest behind the subject and darkens towards the corners, like a lamp behind a coloured screen. The picture shows one thing only: a crude straw doll hanging from a cord, pierced through by three iron nails. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. There is no detail inside the black shapes except one or two small accents in pale green: an eye, the edge of a blade, a flame. The lower part of the picture sinks into solid black, so that feet and ground merge. Flat and graphic: no shading, no modelling, no white outlines.

**hound** (card, 1024 x 1024, seed 1104)

> A shadow-play picture in the manner of shadow-puppet theatre and of cut-paper silhouette films: everything in it is a flat, solid black silhouette with crisp cut edges, set against a glowing ground of one colour, dull ochre, which is brightest behind the subject and darkens towards the corners, like a lamp behind a coloured screen. The picture shows one thing only: a lean war hound standing in profile, head low, ribs showing, a spiked collar round its neck. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. There is no detail inside the black shapes except one or two small accents in bone white: an eye, the edge of a blade, a flame. The lower part of the picture sinks into solid black, so that feet and ground merge. Flat and graphic: no shading, no modelling, no white outlines.

**revenant-knight** (figure, 864 x 1152, seed 2101)

> A shadow-play picture in the manner of shadow-puppet theatre and of cut-paper silhouette films: everything in it is a flat, solid black silhouette with crisp cut edges, set against a glowing ground of one colour, cold grey-blue, which is brightest behind the subject and darkens towards the corners, like a lamp behind a coloured screen. A full-length standing figure as a solid black silhouette, head to foot, alone in the middle of an upright picture, turned so that its outline tells who it is: a revenant knight, a dead man standing in rusted plate armour with the visor shut, both hands resting on the pommel of a notched longsword set point down before him, a torn surcoat hanging from his shoulders. The whole figure is in view, with a little empty ground above the head; no close-up, no cropping. Behind it is only the glowing ground. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. There is no detail inside the black shapes except one or two small accents in pale blue: an eye, the edge of a blade, a flame. The lower part of the picture sinks into solid black, so that feet and ground merge. Flat and graphic: no shading, no modelling, no white outlines.

**ferryman** (figure, 864 x 1152, seed 2102)

> A shadow-play picture in the manner of shadow-puppet theatre and of cut-paper silhouette films: everything in it is a flat, solid black silhouette with crisp cut edges, set against a glowing ground of one colour, dull river green, which is brightest behind the subject and darkens towards the corners, like a lamp behind a coloured screen. A full-length standing figure as a solid black silhouette, head to foot, alone in the middle of an upright picture, turned so that its outline tells who it is: an old ferryman, gaunt, in a hood and a long patched coat, a tall ferry pole upright in his right hand and an unlit iron lantern hanging from his left. The whole figure is in view, with a little empty ground above the head; no close-up, no cropping. Behind it is only the glowing ground. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. There is no detail inside the black shapes except one or two small accents in lantern yellow: an eye, the edge of a blade, a flame. The lower part of the picture sinks into solid black, so that feet and ground merge. Flat and graphic: no shading, no modelling, no white outlines.

**bog-witch** (figure, 864 x 1152, seed 2103)

> A shadow-play picture in the manner of shadow-puppet theatre and of cut-paper silhouette films: everything in it is a flat, solid black silhouette with crisp cut edges, set against a glowing ground of one colour, dark moss green, which is brightest behind the subject and darkens towards the corners, like a lamp behind a coloured screen. A full-length standing figure as a solid black silhouette, head to foot, alone in the middle of an upright picture, turned so that its outline tells who it is: a bog-witch, an old woman in layers of wet rags hung with roots and small bones, barefoot, leaning on a crooked staff, lank grey hair over half her face. The whole figure is in view, with a little empty ground above the head; no close-up, no cropping. Behind it is only the glowing ground. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. There is no detail inside the black shapes except one or two small accents in bone white: an eye, the edge of a blade, a flame. The lower part of the picture sinks into solid black, so that feet and ground merge. Flat and graphic: no shading, no modelling, no white outlines.

**war-axe** (item, 1024 x 1024, seed 3101)

> A shadow-play picture in the manner of shadow-puppet theatre and of cut-paper silhouette films: everything in it is a flat, solid black silhouette with crisp cut edges, set against a glowing ground of one colour, dark bronze brown, which is brightest behind the subject and darkens towards the corners, like a lamp behind a coloured screen. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a bearded war axe on a long ash haft, the haft vertical and the blade turned to the left. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. There is no detail inside the black shapes except one or two small accents in dull gold: an eye, the edge of a blade, a flame. The lower part of the picture sinks into solid black, so that feet and ground merge. Flat and graphic: no shading, no modelling, no white outlines.

**reliquary** (item, 1024 x 1024, seed 3102)

> A shadow-play picture in the manner of shadow-puppet theatre and of cut-paper silhouette films: everything in it is a flat, solid black silhouette with crisp cut edges, set against a glowing ground of one colour, dark bronze brown, which is brightest behind the subject and darkens towards the corners, like a lamp behind a coloured screen. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a small reliquary, a tarnished silver casket on four feet with a round crystal window in its front, and a single finger bone to be seen behind the crystal. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. There is no detail inside the black shapes except one or two small accents in dull gold: an eye, the edge of a blade, a flame. The lower part of the picture sinks into solid black, so that feet and ground merge. Flat and graphic: no shading, no modelling, no white outlines.

**barrow-field** (place, 1536 x 640, seed 4101)

> A shadow-play picture in the manner of shadow-puppet theatre and of cut-paper silhouette films: everything in it is a flat, solid black silhouette with crisp cut edges, set against a glowing ground of one colour, midnight blue, which is brightest behind the subject and darkens towards the corners, like a lamp behind a coloured screen. A wide, low view of a place with nobody in it: a field of low grave mounds and leaning stone crosses under a full moon, with one bare dead tree at the right. The horizon lies in the lower half and the sky takes most of the picture; the shapes are large and few. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. There is no detail inside the black shapes except one or two small accents in moon white: an eye, the edge of a blade, a flame. The lower part of the picture sinks into solid black, so that feet and ground merge. Flat and graphic: no shading, no modelling, no white outlines.

**town-lanes** (background, 1536 x 640, seed 4102)

> A shadow-play picture in the manner of shadow-puppet theatre and of cut-paper silhouette films: everything in it is a flat, solid black silhouette with crisp cut edges, set against a glowing ground of one colour, dusk violet, which is brightest behind the subject and darkens towards the corners, like a lamp behind a coloured screen. A very wide view of a place with nobody in it, seen at eye level like a stage and built from flat black silhouettes in two or three layers: the back lanes of a poor market town at dusk, leaning timber houses at both sides, a mud street, a covered well in the distance. The middle of the picture is open and empty; the things of the place stand at the far left, at the far right and in the distance. The lower third of the picture is solid black. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. There is no detail inside the black shapes except one or two small accents in window amber: an eye, the edge of a blade, a flame. The lower part of the picture sinks into solid black, so that feet and ground merge. Flat and graphic: no shading, no modelling, no white outlines.

**plague-cart** (event, 1216 x 832, seed 5101)

> A shadow-play picture in the manner of shadow-puppet theatre and of cut-paper silhouette films: everything in it is a flat, solid black silhouette with crisp cut edges, set against a glowing ground of one colour, sallow grey-yellow, which is brightest behind the subject and darkens towards the corners, like a lamp behind a coloured screen. A scene with a few small whole figures, seen from a little way off, no close-ups: a plague cart stopped before a village door marked with a red cross, two hooded bearers lifting a shrouded body onto it, and a child watching from the next doorway. It reads at a glance: who is there, and what is happening. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. There is no detail inside the black shapes except one or two small accents in dull red: an eye, the edge of a blade, a flame. The lower part of the picture sinks into solid black, so that feet and ground merge. Flat and graphic: no shading, no modelling, no white outlines.

### LoRA variant `shadow-play+silhouette`

The prompts of `shadow-play`, painted with a LoRA from https://civitai.com/models/391031

- with `flux1-dev`: LoRA file `silhouette style v1.safetensors` at strength 1; set before each prompt: `silhouette, covered in shadow, `
- with `z-image-turbo`: LoRA file `silhouette style v1.1.safetensors` at strength 1; set before each prompt: `silhouette, cinematic style, `

### LoRA variant `shadow-play+paper-cutout`

The prompts of `shadow-play`, painted with a LoRA from https://huggingface.co/Norod78/Flux_1_Dev_LoRA_Paper-Cutout-Style

- with `flux1-dev`: LoRA file `Flux_1_Dev_LoRA_Paper-Cutout-Style.safetensors` at strength 1; set before each prompt: `Paper Cutout Style, `

## Edge-lit figures in the dark (`edge-lit`)

Negative, for models that take one: photograph, film still, cinematic, 3d render, glossy, lens flare, neon, glowing eyes, bright daylight, cartoon, anime, comic, text, letters, watermark, signature, border, frame

**strike** (card, 1024 x 1024, seed 1101)

> A night picture painted in oils in the tenebrist manner of the seventeenth-century candlelight painters: the subject is a near-black mass almost lost in deep darkness, and is drawn only by a thin edge of pale gold light that runs along its outline from a light behind it and to one side. The picture shows one thing only: a plain longsword, point up. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. Deep black all around, with a faint haze of deep blood red behind the subject and nothing else lit. Matte and painterly, the brushwork visible, solemn and still; the lower part of the subject is lost in darkness. A painting, not a photograph and not a film still.

**raised-shield** (card, 1024 x 1024, seed 1102)

> A night picture painted in oils in the tenebrist manner of the seventeenth-century candlelight painters: the subject is a near-black mass almost lost in deep darkness, and is drawn only by a thin edge of pale gold light that runs along its outline from a light behind it and to one side. The picture shows one thing only: a battered heater shield facing the viewer, with the stump of a broken arrow standing in it. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. Deep black all around, with a faint haze of cold steel blue behind the subject and nothing else lit. Matte and painterly, the brushwork visible, solemn and still; the lower part of the subject is lost in darkness. A painting, not a photograph and not a film still.

**curse** (card, 1024 x 1024, seed 1103)

> A night picture painted in oils in the tenebrist manner of the seventeenth-century candlelight painters: the subject is a near-black mass almost lost in deep darkness, and is drawn only by a thin edge of pale green light that runs along its outline from a light behind it and to one side. The picture shows one thing only: a crude straw doll hanging from a cord, pierced through by three iron nails. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. Deep black all around, with a faint haze of sickly violet behind the subject and nothing else lit. Matte and painterly, the brushwork visible, solemn and still; the lower part of the subject is lost in darkness. A painting, not a photograph and not a film still.

**hound** (card, 1024 x 1024, seed 1104)

> A night picture painted in oils in the tenebrist manner of the seventeenth-century candlelight painters: the subject is a near-black mass almost lost in deep darkness, and is drawn only by a thin edge of bone white light that runs along its outline from a light behind it and to one side. The picture shows one thing only: a lean war hound standing in profile, head low, ribs showing, a spiked collar round its neck. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. Deep black all around, with a faint haze of dull ochre behind the subject and nothing else lit. Matte and painterly, the brushwork visible, solemn and still; the lower part of the subject is lost in darkness. A painting, not a photograph and not a film still.

**revenant-knight** (figure, 864 x 1152, seed 2101)

> A night picture painted in oils in the tenebrist manner of the seventeenth-century candlelight painters: the subject is a near-black mass almost lost in deep darkness, and is drawn only by a thin edge of pale blue light that runs along its outline from a light behind it and to one side. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: a revenant knight, a dead man standing in rusted plate armour with the visor shut, both hands resting on the pommel of a notched longsword set point down before him, a torn surcoat hanging from his shoulders. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Deep black all around, with a faint haze of cold grey-blue behind the subject and nothing else lit. Matte and painterly, the brushwork visible, solemn and still; the lower part of the subject is lost in darkness. A painting, not a photograph and not a film still.

**ferryman** (figure, 864 x 1152, seed 2102)

> A night picture painted in oils in the tenebrist manner of the seventeenth-century candlelight painters: the subject is a near-black mass almost lost in deep darkness, and is drawn only by a thin edge of lantern yellow light that runs along its outline from a light behind it and to one side. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: an old ferryman, gaunt, in a hood and a long patched coat, a tall ferry pole upright in his right hand and an unlit iron lantern hanging from his left. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Deep black all around, with a faint haze of dull river green behind the subject and nothing else lit. Matte and painterly, the brushwork visible, solemn and still; the lower part of the subject is lost in darkness. A painting, not a photograph and not a film still.

**bog-witch** (figure, 864 x 1152, seed 2103)

> A night picture painted in oils in the tenebrist manner of the seventeenth-century candlelight painters: the subject is a near-black mass almost lost in deep darkness, and is drawn only by a thin edge of bone white light that runs along its outline from a light behind it and to one side. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: a bog-witch, an old woman in layers of wet rags hung with roots and small bones, barefoot, leaning on a crooked staff, lank grey hair over half her face. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Deep black all around, with a faint haze of dark moss green behind the subject and nothing else lit. Matte and painterly, the brushwork visible, solemn and still; the lower part of the subject is lost in darkness. A painting, not a photograph and not a film still.

**war-axe** (item, 1024 x 1024, seed 3101)

> A night picture painted in oils in the tenebrist manner of the seventeenth-century candlelight painters: the subject is a near-black mass almost lost in deep darkness, and is drawn only by a thin edge of dull gold light that runs along its outline from a light behind it and to one side. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a bearded war axe on a long ash haft, the haft vertical and the blade turned to the left. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. Deep black all around, with a faint haze of dark bronze brown behind the subject and nothing else lit. Matte and painterly, the brushwork visible, solemn and still; the lower part of the subject is lost in darkness. A painting, not a photograph and not a film still.

**reliquary** (item, 1024 x 1024, seed 3102)

> A night picture painted in oils in the tenebrist manner of the seventeenth-century candlelight painters: the subject is a near-black mass almost lost in deep darkness, and is drawn only by a thin edge of dull gold light that runs along its outline from a light behind it and to one side. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a small reliquary, a tarnished silver casket on four feet with a round crystal window in its front, and a single finger bone to be seen behind the crystal. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. Deep black all around, with a faint haze of dark bronze brown behind the subject and nothing else lit. Matte and painterly, the brushwork visible, solemn and still; the lower part of the subject is lost in darkness. A painting, not a photograph and not a film still.

**barrow-field** (place, 1536 x 640, seed 4101)

> A night picture painted in oils in the tenebrist manner of the seventeenth-century candlelight painters: the subject is a near-black mass almost lost in deep darkness, and is drawn only by a thin edge of moon white light that runs along its outline from a light behind it and to one side. A wide, low view of a place with nobody in it: a field of low grave mounds and leaning stone crosses under a full moon, with one bare dead tree at the right. The horizon lies in the lower half and the sky takes most of the picture; the shapes are large and few. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Deep black all around, with a faint haze of midnight blue behind the subject and nothing else lit. Matte and painterly, the brushwork visible, solemn and still; the lower part of the subject is lost in darkness. A painting, not a photograph and not a film still.

**town-lanes** (background, 1536 x 640, seed 4102)

> A night picture painted in oils in the tenebrist manner of the seventeenth-century candlelight painters: the subject is a near-black mass almost lost in deep darkness, and is drawn only by a thin edge of window amber light that runs along its outline from a light behind it and to one side. A very wide view of a place with nobody in it, seen at eye level like a stage: the back lanes of a poor market town at dusk, leaning timber houses at both sides, a mud street, a covered well in the distance. The middle of the picture is open and empty; the things of the place stand at the far left, at the far right and in the distance. The lower third of the picture is plain dark ground. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Deep black all around, with a faint haze of dusk violet behind the subject and nothing else lit. Matte and painterly, the brushwork visible, solemn and still; the lower part of the subject is lost in darkness. A painting, not a photograph and not a film still.

**plague-cart** (event, 1216 x 832, seed 5101)

> A night picture painted in oils in the tenebrist manner of the seventeenth-century candlelight painters: the subject is a near-black mass almost lost in deep darkness, and is drawn only by a thin edge of dull red light that runs along its outline from a light behind it and to one side. A scene with a few small whole figures, seen from a little way off, no close-ups: a plague cart stopped before a village door marked with a red cross, two hooded bearers lifting a shrouded body onto it, and a child watching from the next doorway. It reads at a glance: who is there, and what is happening. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Deep black all around, with a faint haze of sallow grey-yellow behind the subject and nothing else lit. Matte and painterly, the brushwork visible, solemn and still; the lower part of the subject is lost in darkness. A painting, not a photograph and not a film still.

### LoRA variant `edge-lit+chiaroscuro`

The prompts of `edge-lit`, painted with a LoRA from https://civitai.com/models/2509646

- with `flux1-dev`: LoRA file `Chiaroscuro_Flux.safetensors` at strength 0.75; set before each prompt: `v67chiaroscuro, `
- with `z-image-turbo`: LoRA file `V67_Chiaroscuro_zimageturbo_3400758_epoch_1.safetensors` at strength 0.75; set before each prompt: `v67chiaroscuro, `

### LoRA variant `edge-lit+silhouette`

The prompts of `edge-lit`, painted with a LoRA from https://civitai.com/models/391031

- with `flux1-dev`: LoRA file `silhouette style v1.safetensors` at strength 1; set before each prompt: `silhouette, covered in shadow, `
- with `z-image-turbo`: LoRA file `silhouette style v1.1.safetensors` at strength 1; set before each prompt: `silhouette, cinematic style, `

## Illuminated miniature on a dark ground (`illuminated`)

Negative, for models that take one: text, letters, script, calligraphy, page of a book, margin decoration, border, frame, cartoon, caricature, funny, grotesque, photograph, 3d render, modern, watermark, signature

**strike** (card, 1024 x 1024, seed 1101)

> A miniature from an illuminated manuscript of about the year 1400, in the grave courtly manner of the International Gothic illuminators: egg tempera and burnished gold leaf on vellum, flat clear colours, fine dark outlines, little modelling. The picture shows one thing only: a plain longsword, point up. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. The ground behind the subject is a flat field of deep blood red covered with a fine diaper pattern in gold; the gold leaf catches the light, and the chief colour beside it is pale gold. Grave and dignified, with nothing comic or grotesque in it. A picture only: no script, no initials, no page, no margin, no border.

**raised-shield** (card, 1024 x 1024, seed 1102)

> A miniature from an illuminated manuscript of about the year 1400, in the grave courtly manner of the International Gothic illuminators: egg tempera and burnished gold leaf on vellum, flat clear colours, fine dark outlines, little modelling. The picture shows one thing only: a battered heater shield facing the viewer, with the stump of a broken arrow standing in it. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. The ground behind the subject is a flat field of cold steel blue covered with a fine diaper pattern in gold; the gold leaf catches the light, and the chief colour beside it is pale gold. Grave and dignified, with nothing comic or grotesque in it. A picture only: no script, no initials, no page, no margin, no border.

**curse** (card, 1024 x 1024, seed 1103)

> A miniature from an illuminated manuscript of about the year 1400, in the grave courtly manner of the International Gothic illuminators: egg tempera and burnished gold leaf on vellum, flat clear colours, fine dark outlines, little modelling. The picture shows one thing only: a crude straw doll hanging from a cord, pierced through by three iron nails. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. The ground behind the subject is a flat field of sickly violet covered with a fine diaper pattern in gold; the gold leaf catches the light, and the chief colour beside it is pale green. Grave and dignified, with nothing comic or grotesque in it. A picture only: no script, no initials, no page, no margin, no border.

**hound** (card, 1024 x 1024, seed 1104)

> A miniature from an illuminated manuscript of about the year 1400, in the grave courtly manner of the International Gothic illuminators: egg tempera and burnished gold leaf on vellum, flat clear colours, fine dark outlines, little modelling. The picture shows one thing only: a lean war hound standing in profile, head low, ribs showing, a spiked collar round its neck. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. The ground behind the subject is a flat field of dull ochre covered with a fine diaper pattern in gold; the gold leaf catches the light, and the chief colour beside it is bone white. Grave and dignified, with nothing comic or grotesque in it. A picture only: no script, no initials, no page, no margin, no border.

**revenant-knight** (figure, 864 x 1152, seed 2101)

> A miniature from an illuminated manuscript of about the year 1400, in the grave courtly manner of the International Gothic illuminators: egg tempera and burnished gold leaf on vellum, flat clear colours, fine dark outlines, little modelling. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: a revenant knight, a dead man standing in rusted plate armour with the visor shut, both hands resting on the pommel of a notched longsword set point down before him, a torn surcoat hanging from his shoulders. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The ground behind the subject is a flat field of cold grey-blue covered with a fine diaper pattern in gold; the gold leaf catches the light, and the chief colour beside it is pale blue. Grave and dignified, with nothing comic or grotesque in it. A picture only: no script, no initials, no page, no margin, no border.

**ferryman** (figure, 864 x 1152, seed 2102)

> A miniature from an illuminated manuscript of about the year 1400, in the grave courtly manner of the International Gothic illuminators: egg tempera and burnished gold leaf on vellum, flat clear colours, fine dark outlines, little modelling. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: an old ferryman, gaunt, in a hood and a long patched coat, a tall ferry pole upright in his right hand and an unlit iron lantern hanging from his left. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The ground behind the subject is a flat field of dull river green covered with a fine diaper pattern in gold; the gold leaf catches the light, and the chief colour beside it is lantern yellow. Grave and dignified, with nothing comic or grotesque in it. A picture only: no script, no initials, no page, no margin, no border.

**bog-witch** (figure, 864 x 1152, seed 2103)

> A miniature from an illuminated manuscript of about the year 1400, in the grave courtly manner of the International Gothic illuminators: egg tempera and burnished gold leaf on vellum, flat clear colours, fine dark outlines, little modelling. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: a bog-witch, an old woman in layers of wet rags hung with roots and small bones, barefoot, leaning on a crooked staff, lank grey hair over half her face. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The ground behind the subject is a flat field of dark moss green covered with a fine diaper pattern in gold; the gold leaf catches the light, and the chief colour beside it is bone white. Grave and dignified, with nothing comic or grotesque in it. A picture only: no script, no initials, no page, no margin, no border.

**war-axe** (item, 1024 x 1024, seed 3101)

> A miniature from an illuminated manuscript of about the year 1400, in the grave courtly manner of the International Gothic illuminators: egg tempera and burnished gold leaf on vellum, flat clear colours, fine dark outlines, little modelling. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a bearded war axe on a long ash haft, the haft vertical and the blade turned to the left. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. The ground behind the subject is a flat field of dark bronze brown covered with a fine diaper pattern in gold; the gold leaf catches the light, and the chief colour beside it is dull gold. Grave and dignified, with nothing comic or grotesque in it. A picture only: no script, no initials, no page, no margin, no border.

**reliquary** (item, 1024 x 1024, seed 3102)

> A miniature from an illuminated manuscript of about the year 1400, in the grave courtly manner of the International Gothic illuminators: egg tempera and burnished gold leaf on vellum, flat clear colours, fine dark outlines, little modelling. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a small reliquary, a tarnished silver casket on four feet with a round crystal window in its front, and a single finger bone to be seen behind the crystal. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. The ground behind the subject is a flat field of dark bronze brown covered with a fine diaper pattern in gold; the gold leaf catches the light, and the chief colour beside it is dull gold. Grave and dignified, with nothing comic or grotesque in it. A picture only: no script, no initials, no page, no margin, no border.

**barrow-field** (place, 1536 x 640, seed 4101)

> A miniature from an illuminated manuscript of about the year 1400, in the grave courtly manner of the International Gothic illuminators: egg tempera and burnished gold leaf on vellum, flat clear colours, fine dark outlines, little modelling. A wide, low view of a place with nobody in it: a field of low grave mounds and leaning stone crosses under a full moon, with one bare dead tree at the right. The horizon lies in the lower half and the sky takes most of the picture; the shapes are large and few. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The ground behind the subject is a flat field of midnight blue covered with a fine diaper pattern in gold; the gold leaf catches the light, and the chief colour beside it is moon white. Grave and dignified, with nothing comic or grotesque in it. A picture only: no script, no initials, no page, no margin, no border.

**town-lanes** (background, 1536 x 640, seed 4102)

> A miniature from an illuminated manuscript of about the year 1400, in the grave courtly manner of the International Gothic illuminators: egg tempera and burnished gold leaf on vellum, flat clear colours, fine dark outlines, little modelling. A very wide view of a place with nobody in it, seen at eye level like a stage: the back lanes of a poor market town at dusk, leaning timber houses at both sides, a mud street, a covered well in the distance. The middle of the picture is open and empty; the things of the place stand at the far left, at the far right and in the distance. The lower third of the picture is plain dark ground. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The ground behind the subject is a flat field of dusk violet covered with a fine diaper pattern in gold; the gold leaf catches the light, and the chief colour beside it is window amber. Grave and dignified, with nothing comic or grotesque in it. A picture only: no script, no initials, no page, no margin, no border.

**plague-cart** (event, 1216 x 832, seed 5101)

> A miniature from an illuminated manuscript of about the year 1400, in the grave courtly manner of the International Gothic illuminators: egg tempera and burnished gold leaf on vellum, flat clear colours, fine dark outlines, little modelling. A scene with a few small whole figures, seen from a little way off, no close-ups: a plague cart stopped before a village door marked with a red cross, two hooded bearers lifting a shrouded body onto it, and a child watching from the next doorway. It reads at a glance: who is there, and what is happening. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The ground behind the subject is a flat field of sallow grey-yellow covered with a fine diaper pattern in gold; the gold leaf catches the light, and the chief colour beside it is dull red. Grave and dignified, with nothing comic or grotesque in it. A picture only: no script, no initials, no page, no margin, no border.

### LoRA variant `illuminated+manuscript`

The prompts of `illuminated`, painted with a LoRA from https://civitai.com/models/1260139

- with `flux1-dev`: LoRA file `ral-medieval-manuscripts-flux.safetensors` at strength 1; set before each prompt: `Illuminated manuscript illustration of `

### LoRA variant `illuminated+medieval-ce`

The prompts of `illuminated`, painted with a LoRA from https://civitai.com/models/754926

- with `flux1-dev`: LoRA file `Medieval02-00_CE_FLUX_AIT.safetensors` at strength 1; set before each prompt: `mdvlCE, `
- with `z-image-turbo`: LoRA file `Medieval02_CE_ZIMGT_AIT5k.safetensors` at strength 1; set before each prompt: nothing
- with `z-image`: LoRA file `Medieval02_CE_ZIMG_AIT4k.safetensors` at strength 1; set before each prompt: nothing

## Woodcut with one colour (`woodcut`)

Negative, for models that take one: fine engraving, thin lines, grey tones, pencil, photograph, 3d render, full colour, many colours, cartoon, comic, manga, text, letters, monogram, caption, border, frame, watermark

**strike** (card, 1024 x 1024, seed 1101)

> A woodcut print of the early sixteenth century in the manner of the German masters of the Dance of Death: bold black lines cut with a knife, strong simple hatching, heavy areas of solid black, printed on warm aged paper. The picture shows one thing only: a plain longsword, point up. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. Black ink and bare paper only, with one single flat colour added by hand, pale gold, used in one or two places. Few lines, and thick ones: plain enough to read when printed very small. Stern and sober. No lettering, no monogram, no caption, no border line.

**raised-shield** (card, 1024 x 1024, seed 1102)

> A woodcut print of the early sixteenth century in the manner of the German masters of the Dance of Death: bold black lines cut with a knife, strong simple hatching, heavy areas of solid black, printed on warm aged paper. The picture shows one thing only: a battered heater shield facing the viewer, with the stump of a broken arrow standing in it. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. Black ink and bare paper only, with one single flat colour added by hand, pale gold, used in one or two places. Few lines, and thick ones: plain enough to read when printed very small. Stern and sober. No lettering, no monogram, no caption, no border line.

**curse** (card, 1024 x 1024, seed 1103)

> A woodcut print of the early sixteenth century in the manner of the German masters of the Dance of Death: bold black lines cut with a knife, strong simple hatching, heavy areas of solid black, printed on warm aged paper. The picture shows one thing only: a crude straw doll hanging from a cord, pierced through by three iron nails. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. Black ink and bare paper only, with one single flat colour added by hand, pale green, used in one or two places. Few lines, and thick ones: plain enough to read when printed very small. Stern and sober. No lettering, no monogram, no caption, no border line.

**hound** (card, 1024 x 1024, seed 1104)

> A woodcut print of the early sixteenth century in the manner of the German masters of the Dance of Death: bold black lines cut with a knife, strong simple hatching, heavy areas of solid black, printed on warm aged paper. The picture shows one thing only: a lean war hound standing in profile, head low, ribs showing, a spiked collar round its neck. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. Black ink and bare paper only, with one single flat colour added by hand, bone white, used in one or two places. Few lines, and thick ones: plain enough to read when printed very small. Stern and sober. No lettering, no monogram, no caption, no border line.

**revenant-knight** (figure, 864 x 1152, seed 2101)

> A woodcut print of the early sixteenth century in the manner of the German masters of the Dance of Death: bold black lines cut with a knife, strong simple hatching, heavy areas of solid black, printed on warm aged paper. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: a revenant knight, a dead man standing in rusted plate armour with the visor shut, both hands resting on the pommel of a notched longsword set point down before him, a torn surcoat hanging from his shoulders. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Black ink and bare paper only, with one single flat colour added by hand, pale blue, used in one or two places. Few lines, and thick ones: plain enough to read when printed very small. Stern and sober. No lettering, no monogram, no caption, no border line.

**ferryman** (figure, 864 x 1152, seed 2102)

> A woodcut print of the early sixteenth century in the manner of the German masters of the Dance of Death: bold black lines cut with a knife, strong simple hatching, heavy areas of solid black, printed on warm aged paper. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: an old ferryman, gaunt, in a hood and a long patched coat, a tall ferry pole upright in his right hand and an unlit iron lantern hanging from his left. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Black ink and bare paper only, with one single flat colour added by hand, lantern yellow, used in one or two places. Few lines, and thick ones: plain enough to read when printed very small. Stern and sober. No lettering, no monogram, no caption, no border line.

**bog-witch** (figure, 864 x 1152, seed 2103)

> A woodcut print of the early sixteenth century in the manner of the German masters of the Dance of Death: bold black lines cut with a knife, strong simple hatching, heavy areas of solid black, printed on warm aged paper. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: a bog-witch, an old woman in layers of wet rags hung with roots and small bones, barefoot, leaning on a crooked staff, lank grey hair over half her face. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Black ink and bare paper only, with one single flat colour added by hand, bone white, used in one or two places. Few lines, and thick ones: plain enough to read when printed very small. Stern and sober. No lettering, no monogram, no caption, no border line.

**war-axe** (item, 1024 x 1024, seed 3101)

> A woodcut print of the early sixteenth century in the manner of the German masters of the Dance of Death: bold black lines cut with a knife, strong simple hatching, heavy areas of solid black, printed on warm aged paper. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a bearded war axe on a long ash haft, the haft vertical and the blade turned to the left. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. Black ink and bare paper only, with one single flat colour added by hand, dull gold, used in one or two places. Few lines, and thick ones: plain enough to read when printed very small. Stern and sober. No lettering, no monogram, no caption, no border line.

**reliquary** (item, 1024 x 1024, seed 3102)

> A woodcut print of the early sixteenth century in the manner of the German masters of the Dance of Death: bold black lines cut with a knife, strong simple hatching, heavy areas of solid black, printed on warm aged paper. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a small reliquary, a tarnished silver casket on four feet with a round crystal window in its front, and a single finger bone to be seen behind the crystal. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. Black ink and bare paper only, with one single flat colour added by hand, dull gold, used in one or two places. Few lines, and thick ones: plain enough to read when printed very small. Stern and sober. No lettering, no monogram, no caption, no border line.

**barrow-field** (place, 1536 x 640, seed 4101)

> A woodcut print of the early sixteenth century in the manner of the German masters of the Dance of Death: bold black lines cut with a knife, strong simple hatching, heavy areas of solid black, printed on warm aged paper. A wide, low view of a place with nobody in it: a field of low grave mounds and leaning stone crosses under a full moon, with one bare dead tree at the right. The horizon lies in the lower half and the sky takes most of the picture; the shapes are large and few. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Black ink and bare paper only, with one single flat colour added by hand, moon white, used in one or two places. Few lines, and thick ones: plain enough to read when printed very small. Stern and sober. No lettering, no monogram, no caption, no border line.

**town-lanes** (background, 1536 x 640, seed 4102)

> A woodcut print of the early sixteenth century in the manner of the German masters of the Dance of Death: bold black lines cut with a knife, strong simple hatching, heavy areas of solid black, printed on warm aged paper. A very wide view of a place with nobody in it, seen at eye level like a stage: the back lanes of a poor market town at dusk, leaning timber houses at both sides, a mud street, a covered well in the distance. The middle of the picture is open and empty; the things of the place stand at the far left, at the far right and in the distance. The lower third of the picture is plain dark ground. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Black ink and bare paper only, with one single flat colour added by hand, window amber, used in one or two places. Few lines, and thick ones: plain enough to read when printed very small. Stern and sober. No lettering, no monogram, no caption, no border line.

**plague-cart** (event, 1216 x 832, seed 5101)

> A woodcut print of the early sixteenth century in the manner of the German masters of the Dance of Death: bold black lines cut with a knife, strong simple hatching, heavy areas of solid black, printed on warm aged paper. A scene with a few small whole figures, seen from a little way off, no close-ups: a plague cart stopped before a village door marked with a red cross, two hooded bearers lifting a shrouded body onto it, and a child watching from the next doorway. It reads at a glance: who is there, and what is happening. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Black ink and bare paper only, with one single flat colour added by hand, dull red, used in one or two places. Few lines, and thick ones: plain enough to read when printed very small. Stern and sober. No lettering, no monogram, no caption, no border line.

### LoRA variant `woodcut+durer`

The prompts of `woodcut`, painted with a LoRA from https://civitai.com/models/1329814

- with `flux1-dev`: LoRA file `YFG-Albrecht-Durer-v1e3.safetensors` at strength 1; set before each prompt: `YFG-Durer, `

### LoRA variant `woodcut+ink-hatching`

The prompts of `woodcut`, painted with a LoRA from https://civitai.com/models/1717646

- with `flux1-dev`: LoRA file `1024_1NK_H4TCH1NG_flux.safetensors` at strength 1; set before each prompt: `1NK_H4TCH1NG, `
- with `z-image-turbo`: LoRA file `1NK_H4TCH1NG_zimage_1024.safetensors` at strength 1.3; set before each prompt: `1NK_H4TCH1NG, `

### LoRA variant `woodcut+art-cards`

The prompts of `woodcut`, painted with a LoRA from https://civitai.com/models/2332364

- with `flux1-dev`: LoRA file `medieval-art-cards-flux.safetensors` at strength 1; set before each prompt: `artc4rd, `

### LoRA variant `woodcut+kollwitz`

The prompts of `woodcut`, painted with a LoRA from https://civitai.com/models/1131503

- with `flux1-dev`: LoRA file `kako3_woodcut_cap_d6a3e11.safetensors` at strength 1; set before each prompt: `kako1 woodcut print, `

## White line on black (`white-line`)

Negative, for models that take one: grey tones, soft shading, photograph, 3d render, full colour, white background, paper, cartoon, comic, manga, text, letters, border, frame, watermark, signature

**strike** (card, 1024 x 1024, seed 1101)

> A white-line wood engraving, like scratchboard: the whole picture is solid black, and the subject is drawn in it only by white lines, fine and bold, and by small white areas cut out of the black, as if light picked it out of the dark. The picture shows one thing only: a plain longsword, point up. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. Black and white only, with one single flat colour laid in a few places: pale gold. The black dominates; the corners and the lower part of the picture stay solid black. Sharp, exact and severe. No lettering, no border, no signature.

**raised-shield** (card, 1024 x 1024, seed 1102)

> A white-line wood engraving, like scratchboard: the whole picture is solid black, and the subject is drawn in it only by white lines, fine and bold, and by small white areas cut out of the black, as if light picked it out of the dark. The picture shows one thing only: a battered heater shield facing the viewer, with the stump of a broken arrow standing in it. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. Black and white only, with one single flat colour laid in a few places: pale gold. The black dominates; the corners and the lower part of the picture stay solid black. Sharp, exact and severe. No lettering, no border, no signature.

**curse** (card, 1024 x 1024, seed 1103)

> A white-line wood engraving, like scratchboard: the whole picture is solid black, and the subject is drawn in it only by white lines, fine and bold, and by small white areas cut out of the black, as if light picked it out of the dark. The picture shows one thing only: a crude straw doll hanging from a cord, pierced through by three iron nails. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. Black and white only, with one single flat colour laid in a few places: pale green. The black dominates; the corners and the lower part of the picture stay solid black. Sharp, exact and severe. No lettering, no border, no signature.

**hound** (card, 1024 x 1024, seed 1104)

> A white-line wood engraving, like scratchboard: the whole picture is solid black, and the subject is drawn in it only by white lines, fine and bold, and by small white areas cut out of the black, as if light picked it out of the dark. The picture shows one thing only: a lean war hound standing in profile, head low, ribs showing, a spiked collar round its neck. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. Black and white only, with one single flat colour laid in a few places: bone white. The black dominates; the corners and the lower part of the picture stay solid black. Sharp, exact and severe. No lettering, no border, no signature.

**revenant-knight** (figure, 864 x 1152, seed 2101)

> A white-line wood engraving, like scratchboard: the whole picture is solid black, and the subject is drawn in it only by white lines, fine and bold, and by small white areas cut out of the black, as if light picked it out of the dark. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: a revenant knight, a dead man standing in rusted plate armour with the visor shut, both hands resting on the pommel of a notched longsword set point down before him, a torn surcoat hanging from his shoulders. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Black and white only, with one single flat colour laid in a few places: pale blue. The black dominates; the corners and the lower part of the picture stay solid black. Sharp, exact and severe. No lettering, no border, no signature.

**ferryman** (figure, 864 x 1152, seed 2102)

> A white-line wood engraving, like scratchboard: the whole picture is solid black, and the subject is drawn in it only by white lines, fine and bold, and by small white areas cut out of the black, as if light picked it out of the dark. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: an old ferryman, gaunt, in a hood and a long patched coat, a tall ferry pole upright in his right hand and an unlit iron lantern hanging from his left. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Black and white only, with one single flat colour laid in a few places: lantern yellow. The black dominates; the corners and the lower part of the picture stay solid black. Sharp, exact and severe. No lettering, no border, no signature.

**bog-witch** (figure, 864 x 1152, seed 2103)

> A white-line wood engraving, like scratchboard: the whole picture is solid black, and the subject is drawn in it only by white lines, fine and bold, and by small white areas cut out of the black, as if light picked it out of the dark. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: a bog-witch, an old woman in layers of wet rags hung with roots and small bones, barefoot, leaning on a crooked staff, lank grey hair over half her face. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Black and white only, with one single flat colour laid in a few places: bone white. The black dominates; the corners and the lower part of the picture stay solid black. Sharp, exact and severe. No lettering, no border, no signature.

**war-axe** (item, 1024 x 1024, seed 3101)

> A white-line wood engraving, like scratchboard: the whole picture is solid black, and the subject is drawn in it only by white lines, fine and bold, and by small white areas cut out of the black, as if light picked it out of the dark. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a bearded war axe on a long ash haft, the haft vertical and the blade turned to the left. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. Black and white only, with one single flat colour laid in a few places: dull gold. The black dominates; the corners and the lower part of the picture stay solid black. Sharp, exact and severe. No lettering, no border, no signature.

**reliquary** (item, 1024 x 1024, seed 3102)

> A white-line wood engraving, like scratchboard: the whole picture is solid black, and the subject is drawn in it only by white lines, fine and bold, and by small white areas cut out of the black, as if light picked it out of the dark. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a small reliquary, a tarnished silver casket on four feet with a round crystal window in its front, and a single finger bone to be seen behind the crystal. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. Black and white only, with one single flat colour laid in a few places: dull gold. The black dominates; the corners and the lower part of the picture stay solid black. Sharp, exact and severe. No lettering, no border, no signature.

**barrow-field** (place, 1536 x 640, seed 4101)

> A white-line wood engraving, like scratchboard: the whole picture is solid black, and the subject is drawn in it only by white lines, fine and bold, and by small white areas cut out of the black, as if light picked it out of the dark. A wide, low view of a place with nobody in it: a field of low grave mounds and leaning stone crosses under a full moon, with one bare dead tree at the right. The horizon lies in the lower half and the sky takes most of the picture; the shapes are large and few. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Black and white only, with one single flat colour laid in a few places: moon white. The black dominates; the corners and the lower part of the picture stay solid black. Sharp, exact and severe. No lettering, no border, no signature.

**town-lanes** (background, 1536 x 640, seed 4102)

> A white-line wood engraving, like scratchboard: the whole picture is solid black, and the subject is drawn in it only by white lines, fine and bold, and by small white areas cut out of the black, as if light picked it out of the dark. A very wide view of a place with nobody in it, seen at eye level like a stage: the back lanes of a poor market town at dusk, leaning timber houses at both sides, a mud street, a covered well in the distance. The middle of the picture is open and empty; the things of the place stand at the far left, at the far right and in the distance. The lower third of the picture is plain dark ground. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Black and white only, with one single flat colour laid in a few places: window amber. The black dominates; the corners and the lower part of the picture stay solid black. Sharp, exact and severe. No lettering, no border, no signature.

**plague-cart** (event, 1216 x 832, seed 5101)

> A white-line wood engraving, like scratchboard: the whole picture is solid black, and the subject is drawn in it only by white lines, fine and bold, and by small white areas cut out of the black, as if light picked it out of the dark. A scene with a few small whole figures, seen from a little way off, no close-ups: a plague cart stopped before a village door marked with a red cross, two hooded bearers lifting a shrouded body onto it, and a child watching from the next doorway. It reads at a glance: who is there, and what is happening. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. Black and white only, with one single flat colour laid in a few places: dull red. The black dominates; the corners and the lower part of the picture stay solid black. Sharp, exact and severe. No lettering, no border, no signature.

### LoRA variant `white-line+wood-engraving`

The prompts of `white-line`, painted with a LoRA from https://civitai.com/models/1357707

- with `flux1-dev`: LoRA file `engraving.safetensors` at strength 0.7; set before each prompt: nothing

### LoRA variant `white-line+durer`

The prompts of `white-line`, painted with a LoRA from https://civitai.com/models/1329814

- with `flux1-dev`: LoRA file `YFG-Albrecht-Durer-v1e3.safetensors` at strength 1; set before each prompt: `YFG-Durer, `

### LoRA variant `white-line+ink-hatching`

The prompts of `white-line`, painted with a LoRA from https://civitai.com/models/1717646

- with `flux1-dev`: LoRA file `1024_1NK_H4TCH1NG_flux.safetensors` at strength 1; set before each prompt: `1NK_H4TCH1NG, `
- with `z-image-turbo`: LoRA file `1NK_H4TCH1NG_zimage_1024.safetensors` at strength 1.3; set before each prompt: `1NK_H4TCH1NG, `

### LoRA variant `white-line+etching`

The prompts of `white-line`, painted with a LoRA from https://civitai.com/models/1076085

- with `flux1-dev`: LoRA file `Monochrome_Graphic_Etching.safetensors` at strength 1; set before each prompt: `ArsMJStyle, Monochrome Graphic Etching, `
- with `z-image`: LoRA file `MonochromeGraphicEtchingZBase_000003000.safetensors` at strength 1; set before each prompt: `Monochrome Graphic Etching, `

## Muted oil painting, northern manner (`northern-oil`)

Negative, for models that take one: photograph, 3d render, glossy, digital painting, concept art, fantasy game art, beautiful, glamorous, saturated colours, cartoon, anime, text, letters, frame, border, watermark, signature

**strike** (card, 1024 x 1024, seed 1101)

> An oil painting on an oak panel in the Northern Renaissance manner of the sixteenth-century Flemish and German masters: muted earth colours, cold thin light, exact and unflattering observation, fine cracks in the old varnish. The picture shows one thing only: a plain longsword, point up. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. The palette is browns, greys, bone white and dull green, with pale gold as the one stronger colour, before a dark plain ground of deep blood red. Weathered, poor and unsentimental: plain faces, worn things. An old panel painting, not a photograph and not modern fantasy art. No lettering, no frame.

**raised-shield** (card, 1024 x 1024, seed 1102)

> An oil painting on an oak panel in the Northern Renaissance manner of the sixteenth-century Flemish and German masters: muted earth colours, cold thin light, exact and unflattering observation, fine cracks in the old varnish. The picture shows one thing only: a battered heater shield facing the viewer, with the stump of a broken arrow standing in it. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. The palette is browns, greys, bone white and dull green, with pale gold as the one stronger colour, before a dark plain ground of cold steel blue. Weathered, poor and unsentimental: plain faces, worn things. An old panel painting, not a photograph and not modern fantasy art. No lettering, no frame.

**curse** (card, 1024 x 1024, seed 1103)

> An oil painting on an oak panel in the Northern Renaissance manner of the sixteenth-century Flemish and German masters: muted earth colours, cold thin light, exact and unflattering observation, fine cracks in the old varnish. The picture shows one thing only: a crude straw doll hanging from a cord, pierced through by three iron nails. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. The palette is browns, greys, bone white and dull green, with pale green as the one stronger colour, before a dark plain ground of sickly violet. Weathered, poor and unsentimental: plain faces, worn things. An old panel painting, not a photograph and not modern fantasy art. No lettering, no frame.

**hound** (card, 1024 x 1024, seed 1104)

> An oil painting on an oak panel in the Northern Renaissance manner of the sixteenth-century Flemish and German masters: muted earth colours, cold thin light, exact and unflattering observation, fine cracks in the old varnish. The picture shows one thing only: a lean war hound standing in profile, head low, ribs showing, a spiked collar round its neck. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. The palette is browns, greys, bone white and dull green, with bone white as the one stronger colour, before a dark plain ground of dull ochre. Weathered, poor and unsentimental: plain faces, worn things. An old panel painting, not a photograph and not modern fantasy art. No lettering, no frame.

**revenant-knight** (figure, 864 x 1152, seed 2101)

> An oil painting on an oak panel in the Northern Renaissance manner of the sixteenth-century Flemish and German masters: muted earth colours, cold thin light, exact and unflattering observation, fine cracks in the old varnish. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: a revenant knight, a dead man standing in rusted plate armour with the visor shut, both hands resting on the pommel of a notched longsword set point down before him, a torn surcoat hanging from his shoulders. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The palette is browns, greys, bone white and dull green, with pale blue as the one stronger colour, before a dark plain ground of cold grey-blue. Weathered, poor and unsentimental: plain faces, worn things. An old panel painting, not a photograph and not modern fantasy art. No lettering, no frame.

**ferryman** (figure, 864 x 1152, seed 2102)

> An oil painting on an oak panel in the Northern Renaissance manner of the sixteenth-century Flemish and German masters: muted earth colours, cold thin light, exact and unflattering observation, fine cracks in the old varnish. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: an old ferryman, gaunt, in a hood and a long patched coat, a tall ferry pole upright in his right hand and an unlit iron lantern hanging from his left. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The palette is browns, greys, bone white and dull green, with lantern yellow as the one stronger colour, before a dark plain ground of dull river green. Weathered, poor and unsentimental: plain faces, worn things. An old panel painting, not a photograph and not modern fantasy art. No lettering, no frame.

**bog-witch** (figure, 864 x 1152, seed 2103)

> An oil painting on an oak panel in the Northern Renaissance manner of the sixteenth-century Flemish and German masters: muted earth colours, cold thin light, exact and unflattering observation, fine cracks in the old varnish. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: a bog-witch, an old woman in layers of wet rags hung with roots and small bones, barefoot, leaning on a crooked staff, lank grey hair over half her face. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The palette is browns, greys, bone white and dull green, with bone white as the one stronger colour, before a dark plain ground of dark moss green. Weathered, poor and unsentimental: plain faces, worn things. An old panel painting, not a photograph and not modern fantasy art. No lettering, no frame.

**war-axe** (item, 1024 x 1024, seed 3101)

> An oil painting on an oak panel in the Northern Renaissance manner of the sixteenth-century Flemish and German masters: muted earth colours, cold thin light, exact and unflattering observation, fine cracks in the old varnish. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a bearded war axe on a long ash haft, the haft vertical and the blade turned to the left. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. The palette is browns, greys, bone white and dull green, with dull gold as the one stronger colour, before a dark plain ground of dark bronze brown. Weathered, poor and unsentimental: plain faces, worn things. An old panel painting, not a photograph and not modern fantasy art. No lettering, no frame.

**reliquary** (item, 1024 x 1024, seed 3102)

> An oil painting on an oak panel in the Northern Renaissance manner of the sixteenth-century Flemish and German masters: muted earth colours, cold thin light, exact and unflattering observation, fine cracks in the old varnish. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a small reliquary, a tarnished silver casket on four feet with a round crystal window in its front, and a single finger bone to be seen behind the crystal. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. The palette is browns, greys, bone white and dull green, with dull gold as the one stronger colour, before a dark plain ground of dark bronze brown. Weathered, poor and unsentimental: plain faces, worn things. An old panel painting, not a photograph and not modern fantasy art. No lettering, no frame.

**barrow-field** (place, 1536 x 640, seed 4101)

> An oil painting on an oak panel in the Northern Renaissance manner of the sixteenth-century Flemish and German masters: muted earth colours, cold thin light, exact and unflattering observation, fine cracks in the old varnish. A wide, low view of a place with nobody in it: a field of low grave mounds and leaning stone crosses under a full moon, with one bare dead tree at the right. The horizon lies in the lower half and the sky takes most of the picture; the shapes are large and few. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The palette is browns, greys, bone white and dull green, with moon white as the one stronger colour, before a dark plain ground of midnight blue. Weathered, poor and unsentimental: plain faces, worn things. An old panel painting, not a photograph and not modern fantasy art. No lettering, no frame.

**town-lanes** (background, 1536 x 640, seed 4102)

> An oil painting on an oak panel in the Northern Renaissance manner of the sixteenth-century Flemish and German masters: muted earth colours, cold thin light, exact and unflattering observation, fine cracks in the old varnish. A very wide view of a place with nobody in it, seen at eye level like a stage: the back lanes of a poor market town at dusk, leaning timber houses at both sides, a mud street, a covered well in the distance. The middle of the picture is open and empty; the things of the place stand at the far left, at the far right and in the distance. The lower third of the picture is plain dark ground. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The palette is browns, greys, bone white and dull green, with window amber as the one stronger colour, before a dark plain ground of dusk violet. Weathered, poor and unsentimental: plain faces, worn things. An old panel painting, not a photograph and not modern fantasy art. No lettering, no frame.

**plague-cart** (event, 1216 x 832, seed 5101)

> An oil painting on an oak panel in the Northern Renaissance manner of the sixteenth-century Flemish and German masters: muted earth colours, cold thin light, exact and unflattering observation, fine cracks in the old varnish. A scene with a few small whole figures, seen from a little way off, no close-ups: a plague cart stopped before a village door marked with a red cross, two hooded bearers lifting a shrouded body onto it, and a child watching from the next doorway. It reads at a glance: who is there, and what is happening. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The palette is browns, greys, bone white and dull green, with dull red as the one stronger colour, before a dark plain ground of sallow grey-yellow. Weathered, poor and unsentimental: plain faces, worn things. An old panel painting, not a photograph and not modern fantasy art. No lettering, no frame.

### LoRA variant `northern-oil+grotesque`

The prompts of `northern-oil`, painted with a LoRA from https://civitai.com/models/2335358

- with `flux1-dev`: LoRA file `Secret_Grotesque_Fantasy_FLUX_v1.safetensors` at strength 0.9; set before each prompt: `secret_grotesque_fantasy, heavy gritty texture, painterly style, muted tones, `
- with `z-image-turbo`: LoRA file `Secret_Grotesque_Fantasy_ZIT_v1.safetensors` at strength 0.5; set before each prompt: `secret_grotesque_fantasy, heavy gritty texture, painterly style, muted tones, `
- with `z-image`: LoRA file `Secret_Grotesque_Fantasy_ZIB_v1.safetensors` at strength 0.8; set before each prompt: `heavy gritty texture, painterly style, muted tones, `

### LoRA variant `northern-oil+dark-fantasy`

The prompts of `northern-oil`, painted with a LoRA from https://civitai.com/models/660112

- with `flux1-dev`: LoRA file `dark_fantasy_flux.safetensors` at strength 1; set before each prompt: nothing

### LoRA variant `northern-oil+dark-illustration`

The prompts of `northern-oil`, painted with a LoRA from https://huggingface.co/nerijs/dark-fantasy-illustration-flux

- with `flux1-dev`: LoRA file `darkfantasy_illustration_v2.safetensors` at strength 1.2; set before each prompt: nothing

## Pen, ink and wash (`ink-wash`)

Negative, for models that take one: sumi-e, chinese painting, japanese painting, manga, comic, cartoon, photograph, 3d render, full colour, bright colours, text, letters, signature, stamp, seal, border, frame, watermark

**strike** (card, 1024 x 1024, seed 1101)

> A drawing in pen and brown ink with brush and wash, in the manner of the sketches of the seventeenth-century Dutch masters: quick, sure pen lines, broad transparent washes of dark brown and grey, the lights left as bare toned paper. The picture shows one thing only: a plain longsword, point up. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. The darks gather into a few large masses of wash, and one thin wash of pale gold is the only colour. Spare and grave, unfinished at the edges, the lower part dissolving into loose wash. A European old-master drawing, not East Asian ink painting and not a comic. No lettering, no signature, no collector's stamp, no border.

**raised-shield** (card, 1024 x 1024, seed 1102)

> A drawing in pen and brown ink with brush and wash, in the manner of the sketches of the seventeenth-century Dutch masters: quick, sure pen lines, broad transparent washes of dark brown and grey, the lights left as bare toned paper. The picture shows one thing only: a battered heater shield facing the viewer, with the stump of a broken arrow standing in it. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. The darks gather into a few large masses of wash, and one thin wash of pale gold is the only colour. Spare and grave, unfinished at the edges, the lower part dissolving into loose wash. A European old-master drawing, not East Asian ink painting and not a comic. No lettering, no signature, no collector's stamp, no border.

**curse** (card, 1024 x 1024, seed 1103)

> A drawing in pen and brown ink with brush and wash, in the manner of the sketches of the seventeenth-century Dutch masters: quick, sure pen lines, broad transparent washes of dark brown and grey, the lights left as bare toned paper. The picture shows one thing only: a crude straw doll hanging from a cord, pierced through by three iron nails. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. The darks gather into a few large masses of wash, and one thin wash of pale green is the only colour. Spare and grave, unfinished at the edges, the lower part dissolving into loose wash. A European old-master drawing, not East Asian ink painting and not a comic. No lettering, no signature, no collector's stamp, no border.

**hound** (card, 1024 x 1024, seed 1104)

> A drawing in pen and brown ink with brush and wash, in the manner of the sketches of the seventeenth-century Dutch masters: quick, sure pen lines, broad transparent washes of dark brown and grey, the lights left as bare toned paper. The picture shows one thing only: a lean war hound standing in profile, head low, ribs showing, a spiked collar round its neck. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. The darks gather into a few large masses of wash, and one thin wash of bone white is the only colour. Spare and grave, unfinished at the edges, the lower part dissolving into loose wash. A European old-master drawing, not East Asian ink painting and not a comic. No lettering, no signature, no collector's stamp, no border.

**revenant-knight** (figure, 864 x 1152, seed 2101)

> A drawing in pen and brown ink with brush and wash, in the manner of the sketches of the seventeenth-century Dutch masters: quick, sure pen lines, broad transparent washes of dark brown and grey, the lights left as bare toned paper. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: a revenant knight, a dead man standing in rusted plate armour with the visor shut, both hands resting on the pommel of a notched longsword set point down before him, a torn surcoat hanging from his shoulders. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The darks gather into a few large masses of wash, and one thin wash of pale blue is the only colour. Spare and grave, unfinished at the edges, the lower part dissolving into loose wash. A European old-master drawing, not East Asian ink painting and not a comic. No lettering, no signature, no collector's stamp, no border.

**ferryman** (figure, 864 x 1152, seed 2102)

> A drawing in pen and brown ink with brush and wash, in the manner of the sketches of the seventeenth-century Dutch masters: quick, sure pen lines, broad transparent washes of dark brown and grey, the lights left as bare toned paper. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: an old ferryman, gaunt, in a hood and a long patched coat, a tall ferry pole upright in his right hand and an unlit iron lantern hanging from his left. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The darks gather into a few large masses of wash, and one thin wash of lantern yellow is the only colour. Spare and grave, unfinished at the edges, the lower part dissolving into loose wash. A European old-master drawing, not East Asian ink painting and not a comic. No lettering, no signature, no collector's stamp, no border.

**bog-witch** (figure, 864 x 1152, seed 2103)

> A drawing in pen and brown ink with brush and wash, in the manner of the sketches of the seventeenth-century Dutch masters: quick, sure pen lines, broad transparent washes of dark brown and grey, the lights left as bare toned paper. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: a bog-witch, an old woman in layers of wet rags hung with roots and small bones, barefoot, leaning on a crooked staff, lank grey hair over half her face. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The darks gather into a few large masses of wash, and one thin wash of bone white is the only colour. Spare and grave, unfinished at the edges, the lower part dissolving into loose wash. A European old-master drawing, not East Asian ink painting and not a comic. No lettering, no signature, no collector's stamp, no border.

**war-axe** (item, 1024 x 1024, seed 3101)

> A drawing in pen and brown ink with brush and wash, in the manner of the sketches of the seventeenth-century Dutch masters: quick, sure pen lines, broad transparent washes of dark brown and grey, the lights left as bare toned paper. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a bearded war axe on a long ash haft, the haft vertical and the blade turned to the left. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. The darks gather into a few large masses of wash, and one thin wash of dull gold is the only colour. Spare and grave, unfinished at the edges, the lower part dissolving into loose wash. A European old-master drawing, not East Asian ink painting and not a comic. No lettering, no signature, no collector's stamp, no border.

**reliquary** (item, 1024 x 1024, seed 3102)

> A drawing in pen and brown ink with brush and wash, in the manner of the sketches of the seventeenth-century Dutch masters: quick, sure pen lines, broad transparent washes of dark brown and grey, the lights left as bare toned paper. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a small reliquary, a tarnished silver casket on four feet with a round crystal window in its front, and a single finger bone to be seen behind the crystal. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. The darks gather into a few large masses of wash, and one thin wash of dull gold is the only colour. Spare and grave, unfinished at the edges, the lower part dissolving into loose wash. A European old-master drawing, not East Asian ink painting and not a comic. No lettering, no signature, no collector's stamp, no border.

**barrow-field** (place, 1536 x 640, seed 4101)

> A drawing in pen and brown ink with brush and wash, in the manner of the sketches of the seventeenth-century Dutch masters: quick, sure pen lines, broad transparent washes of dark brown and grey, the lights left as bare toned paper. A wide, low view of a place with nobody in it: a field of low grave mounds and leaning stone crosses under a full moon, with one bare dead tree at the right. The horizon lies in the lower half and the sky takes most of the picture; the shapes are large and few. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The darks gather into a few large masses of wash, and one thin wash of moon white is the only colour. Spare and grave, unfinished at the edges, the lower part dissolving into loose wash. A European old-master drawing, not East Asian ink painting and not a comic. No lettering, no signature, no collector's stamp, no border.

**town-lanes** (background, 1536 x 640, seed 4102)

> A drawing in pen and brown ink with brush and wash, in the manner of the sketches of the seventeenth-century Dutch masters: quick, sure pen lines, broad transparent washes of dark brown and grey, the lights left as bare toned paper. A very wide view of a place with nobody in it, seen at eye level like a stage: the back lanes of a poor market town at dusk, leaning timber houses at both sides, a mud street, a covered well in the distance. The middle of the picture is open and empty; the things of the place stand at the far left, at the far right and in the distance. The lower third of the picture is plain dark ground. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The darks gather into a few large masses of wash, and one thin wash of window amber is the only colour. Spare and grave, unfinished at the edges, the lower part dissolving into loose wash. A European old-master drawing, not East Asian ink painting and not a comic. No lettering, no signature, no collector's stamp, no border.

**plague-cart** (event, 1216 x 832, seed 5101)

> A drawing in pen and brown ink with brush and wash, in the manner of the sketches of the seventeenth-century Dutch masters: quick, sure pen lines, broad transparent washes of dark brown and grey, the lights left as bare toned paper. A scene with a few small whole figures, seen from a little way off, no close-ups: a plague cart stopped before a village door marked with a red cross, two hooded bearers lifting a shrouded body onto it, and a child watching from the next doorway. It reads at a glance: who is there, and what is happening. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. The darks gather into a few large masses of wash, and one thin wash of dull red is the only colour. Spare and grave, unfinished at the edges, the lower part dissolving into loose wash. A European old-master drawing, not East Asian ink painting and not a comic. No lettering, no signature, no collector's stamp, no border.

### LoRA variant `ink-wash+etching`

The prompts of `ink-wash`, painted with a LoRA from https://civitai.com/models/1076085

- with `flux1-dev`: LoRA file `Monochrome_Graphic_Etching.safetensors` at strength 1; set before each prompt: `ArsMJStyle, Monochrome Graphic Etching, `
- with `z-image`: LoRA file `MonochromeGraphicEtchingZBase_000003000.safetensors` at strength 1; set before each prompt: `Monochrome Graphic Etching, `

### LoRA variant `ink-wash+rembrandt`

The prompts of `ink-wash`, painted with a LoRA from https://civitai.com/models/1066444

- with `flux1-dev`: LoRA file `rembr_etch4_cap_d6a3e11.safetensors` at strength 1; set before each prompt: `rembr1 etching, `

## Gouache on black paper (`dark-gouache`)

Negative, for models that take one: children's book, cute, pretty, cartoon, anime, comic, photograph, 3d render, glossy, gradient, airbrush, many colours, text, letters, border, frame, watermark, signature

**strike** (card, 1024 x 1024, seed 1101)

> A gouache painting on black paper in the manner of the early twentieth-century masters of the illustrated book: flat opaque shapes of matte colour with clean edges and a little dry brushwork, a strong simple design, the black of the paper left showing as the shadows. The picture shows one thing only: a plain longsword, point up. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. A limited palette: black, deep blood red, bone white and pale gold, and no other colour. Austere and grim, never pretty and never childlike; the lower part of the picture is left as black paper. No lettering, no border, no signature.

**raised-shield** (card, 1024 x 1024, seed 1102)

> A gouache painting on black paper in the manner of the early twentieth-century masters of the illustrated book: flat opaque shapes of matte colour with clean edges and a little dry brushwork, a strong simple design, the black of the paper left showing as the shadows. The picture shows one thing only: a battered heater shield facing the viewer, with the stump of a broken arrow standing in it. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. A limited palette: black, cold steel blue, bone white and pale gold, and no other colour. Austere and grim, never pretty and never childlike; the lower part of the picture is left as black paper. No lettering, no border, no signature.

**curse** (card, 1024 x 1024, seed 1103)

> A gouache painting on black paper in the manner of the early twentieth-century masters of the illustrated book: flat opaque shapes of matte colour with clean edges and a little dry brushwork, a strong simple design, the black of the paper left showing as the shadows. The picture shows one thing only: a crude straw doll hanging from a cord, pierced through by three iron nails. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. A limited palette: black, sickly violet, bone white and pale green, and no other colour. Austere and grim, never pretty and never childlike; the lower part of the picture is left as black paper. No lettering, no border, no signature.

**hound** (card, 1024 x 1024, seed 1104)

> A gouache painting on black paper in the manner of the early twentieth-century masters of the illustrated book: flat opaque shapes of matte colour with clean edges and a little dry brushwork, a strong simple design, the black of the paper left showing as the shadows. The picture shows one thing only: a lean war hound standing in profile, head low, ribs showing, a spiked collar round its neck. It stands upright in the middle of a square picture, seen straight on, large and simple, filling the upper two thirds of the picture, with empty ground below it. Nothing else is in the picture. A limited palette: black, dull ochre, bone white and bone white, and no other colour. Austere and grim, never pretty and never childlike; the lower part of the picture is left as black paper. No lettering, no border, no signature.

**revenant-knight** (figure, 864 x 1152, seed 2101)

> A gouache painting on black paper in the manner of the early twentieth-century masters of the illustrated book: flat opaque shapes of matte colour with clean edges and a little dry brushwork, a strong simple design, the black of the paper left showing as the shadows. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: a revenant knight, a dead man standing in rusted plate armour with the visor shut, both hands resting on the pommel of a notched longsword set point down before him, a torn surcoat hanging from his shoulders. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. A limited palette: black, cold grey-blue, bone white and pale blue, and no other colour. Austere and grim, never pretty and never childlike; the lower part of the picture is left as black paper. No lettering, no border, no signature.

**ferryman** (figure, 864 x 1152, seed 2102)

> A gouache painting on black paper in the manner of the early twentieth-century masters of the illustrated book: flat opaque shapes of matte colour with clean edges and a little dry brushwork, a strong simple design, the black of the paper left showing as the shadows. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: an old ferryman, gaunt, in a hood and a long patched coat, a tall ferry pole upright in his right hand and an unlit iron lantern hanging from his left. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. A limited palette: black, dull river green, bone white and lantern yellow, and no other colour. Austere and grim, never pretty and never childlike; the lower part of the picture is left as black paper. No lettering, no border, no signature.

**bog-witch** (figure, 864 x 1152, seed 2103)

> A gouache painting on black paper in the manner of the early twentieth-century masters of the illustrated book: flat opaque shapes of matte colour with clean edges and a little dry brushwork, a strong simple design, the black of the paper left showing as the shadows. A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: a bog-witch, an old woman in layers of wet rags hung with roots and small bones, barefoot, leaning on a crooked staff, lank grey hair over half her face. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. A limited palette: black, dark moss green, bone white and bone white, and no other colour. Austere and grim, never pretty and never childlike; the lower part of the picture is left as black paper. No lettering, no border, no signature.

**war-axe** (item, 1024 x 1024, seed 3101)

> A gouache painting on black paper in the manner of the early twentieth-century masters of the illustrated book: flat opaque shapes of matte colour with clean edges and a little dry brushwork, a strong simple design, the black of the paper left showing as the shadows. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a bearded war axe on a long ash haft, the haft vertical and the blade turned to the left. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. A limited palette: black, dark bronze brown, bone white and dull gold, and no other colour. Austere and grim, never pretty and never childlike; the lower part of the picture is left as black paper. No lettering, no border, no signature.

**reliquary** (item, 1024 x 1024, seed 3102)

> A gouache painting on black paper in the manner of the early twentieth-century masters of the illustrated book: flat opaque shapes of matte colour with clean edges and a little dry brushwork, a strong simple design, the black of the paper left showing as the shadows. A single object, alone in the middle of a square picture, standing upright and seen straight on, not tilted, not at an angle: a small reliquary, a tarnished silver casket on four feet with a round crystal window in its front, and a single finger bone to be seen behind the crystal. The whole object is in view with empty ground all around it. Nothing else is in the picture, and nobody holds it. A limited palette: black, dark bronze brown, bone white and dull gold, and no other colour. Austere and grim, never pretty and never childlike; the lower part of the picture is left as black paper. No lettering, no border, no signature.

**barrow-field** (place, 1536 x 640, seed 4101)

> A gouache painting on black paper in the manner of the early twentieth-century masters of the illustrated book: flat opaque shapes of matte colour with clean edges and a little dry brushwork, a strong simple design, the black of the paper left showing as the shadows. A wide, low view of a place with nobody in it: a field of low grave mounds and leaning stone crosses under a full moon, with one bare dead tree at the right. The horizon lies in the lower half and the sky takes most of the picture; the shapes are large and few. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. A limited palette: black, midnight blue, bone white and moon white, and no other colour. Austere and grim, never pretty and never childlike; the lower part of the picture is left as black paper. No lettering, no border, no signature.

**town-lanes** (background, 1536 x 640, seed 4102)

> A gouache painting on black paper in the manner of the early twentieth-century masters of the illustrated book: flat opaque shapes of matte colour with clean edges and a little dry brushwork, a strong simple design, the black of the paper left showing as the shadows. A very wide view of a place with nobody in it, seen at eye level like a stage: the back lanes of a poor market town at dusk, leaning timber houses at both sides, a mud street, a covered well in the distance. The middle of the picture is open and empty; the things of the place stand at the far left, at the far right and in the distance. The lower third of the picture is plain dark ground. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. A limited palette: black, dusk violet, bone white and window amber, and no other colour. Austere and grim, never pretty and never childlike; the lower part of the picture is left as black paper. No lettering, no border, no signature.

**plague-cart** (event, 1216 x 832, seed 5101)

> A gouache painting on black paper in the manner of the early twentieth-century masters of the illustrated book: flat opaque shapes of matte colour with clean edges and a little dry brushwork, a strong simple design, the black of the paper left showing as the shadows. A scene with a few small whole figures, seen from a little way off, no close-ups: a plague cart stopped before a village door marked with a red cross, two hooded bearers lifting a shrouded body onto it, and a child watching from the next doorway. It reads at a glance: who is there, and what is happening. A harsh, poor, late-medieval northern land in decline; nothing modern, no machines. A limited palette: black, sallow grey-yellow, bone white and dull red, and no other colour. Austere and grim, never pretty and never childlike; the lower part of the picture is left as black paper. No lettering, no border, no signature.

### LoRA variant `dark-gouache+gouache-ce`

The prompts of `dark-gouache`, painted with a LoRA from https://civitai.com/models/1865703

- with `flux1-dev`: LoRA file `Gouache01a_CE_FLUX_AIT3k.safetensors` at strength 1; set before each prompt: `gcheCE_style, Gouache painting style, `
