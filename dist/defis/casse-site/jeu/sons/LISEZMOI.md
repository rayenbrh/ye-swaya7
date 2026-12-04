# Sons du Musée muré (Mixkit, licence gratuite)

1. Sur https://mixkit.co/free-sound-effects/, cherchez le mot-clé de la ligne, écoutez le son, puis téléchargez-le (bouton Download, en .wav ou .mp3).
2. Renommez le fichier comme dans la colonne « fichier » et mettez-le dans ce dossier `jeu/sons/`.
3. Ajoutez la ligne correspondante dans `sons.json`, par exemple :
   `{ "brique": "brique.mp3", "pierre": "pierre.mp3" }`

Un son absent n'est pas grave : le jeu génère alors son propre son.

| clé (sons.json) | fichier | moment du jeu | mot-clé Mixkit |
|---|---|---|---|
| brique | brique.mp3 | brique cassée | "brick break" / "rock break" |
| pierre | pierre.mp3 | pierre gravée touchée | "stone hit" |
| bois | bois.mp3 | caisse FRAGILE brisée | "wood break" / "wooden crash" |
| corde | corde.mp3 | lanterne sur le cordon | "soft hit" / "cloth impact" |
| rebord | rebord.mp3 | rebond sur un mur ou une colonne | "small hit" / "knock" |
| bonus | bonus.mp3 | pièce bonus attrapée | "coin" / "bonus" |
| malus | malus.mp3 | malus ou glitch | "glitch" / "error" |
| perdu | perdu.mp3 | lanterne perdue | "fail" / "lose" |
| laser | laser.mp3 | alarme laser | "alarm" / "laser" |
| cristal | cristal.mp3 | boss touché | "glass break" / "crystal" |
| victoire | victoire.mp3 | salle rouverte | "achievement" / "win" |
| porte | porte.mp3 | entrée dans une salle | "door open" / "heavy door" |
| decouverte | decouverte.mp3 | découverte trouvée | "magic chime" / "notification" |
| robot | robot.mp3 | robot vigile | "robot" / "mechanical" |
| voyage | voyage.mp3 | tunnel du temps entre deux salles | "whoosh" / "time travel" / "riser" |
| fragment | fragment.mp3 | un fragment de mémoire rejoint la vitrine | "magic sparkle" / "twinkle" |
| verre | verre.mp3 | lanterne contre la vitrine | "glass tap" / "glass clink" |
| coeur | coeur.mp3 | l'Oubli est presque plein | "heartbeat" |
| alerte | alerte.mp3 | l'Oubli monte / vous rattrape | "alarm" / "warning" |
| voix | voix.mp3 | petit « bip » quand le conservateur parle sans voix | "typewriter" / "text blip" |
| ooh | ooh.mp3 | la foule de visiteurs s'émerveille (combo) | "crowd wow" / "crowd ooh" |
| bravo | bravo.mp3 | applaudissements (salle rouverte, bonne réponse) | "applause" / "small crowd clap" |
| trombone | trombone.mp3 | lanterne perdue (wah-wah triste) | "sad trombone" / "fail trombone" |
| sifflet | sifflet.mp3 | un pouvoir est utilisé | "slide whistle" / "cartoon whistle" |
| pouet | pouet.mp3 | petit bruit comique | "cartoon horn" / "bike horn" |
| flash | flash.mp3 | un visiteur prend une photo | "camera shutter" |
| ding | ding.mp3 | bonne réponse à la porte | "correct answer" / "ding" |
| buzz | buzz.mp3 | mauvaise réponse à la porte | "wrong answer" / "buzzer" |
| marteau | marteau.mp3 | le marteau « Adopté ! », lettre scellée | "gavel" / "wood knock" |
