---
title: '¿Y si Windows fuese open source?'
slug: y-si-windows-fuese-open-source
translationKey: open-source-windows
publishDate: '2026-12-28'
description: 'Me gusta Linux, pero Windows me da menos problemas. ¿Sería el mejor sistema operativo si su código fuese abierto y modular?'
tags:
  - 'Informática'
  - 'sistemas operativos'
  - 'Software'
language: es
draft: true
---

Voy a decir algo raro viniendo de alguien pro Linux: Windows me ha dado bastantes menos problemas.

He usado Windows durante años, he tenido Arch como sistema principal y ahora llevo Fedora con KDE en el portátil. KDE me encanta. Arch me encanta. Y aun así, cuando necesito que todo funcione a la primera, acabo en Windows. Me falta macOS, que no he podido probar en serio porque para eso hay que comprar un Mac.

Así que llevo un tiempo dándole vueltas a una pregunta: **si Windows fuese open source y modular, ¿lo considerarías el mejor sistema operativo?**

## Windows de fábrica y Windows con mimo

Recién instalado, Windows me parece el menos eficiente de los tres: procesos que no has pedido, aplicaciones que no vas a abrir, anuncios donde no deberían estar y una telemetría que nadie te explica bien.

Pero hay otro Windows, el que queda después de dedicarle tiempo. Quitas lo que sobra, controlas lo que arranca con el sistema, eliges tus programas y cambia por completo. La primera vez se te pueden ir varias semanas, probando y volviendo atrás. Cuando ya sabes exactamente lo que quieres, son uno o dos días. Y si lo dejas en scripts, lo haces una vez y listo. Con mimo es rápido, estable y lo mueve casi todo.

El problema es justo ese: **el mimo lo pones tú**. Un buen sistema no debería necesitar una limpieza el primer día.

Y luego está el Explorador de archivos, mi cruz personal. Abro una carpeta llena de imágenes o hago una búsqueda grande y se queda colgado. No es manía mía: Microsoft ha reconocido que [cargaba demasiado trabajo en el hilo de la interfaz](https://www.windowslatest.com/2026/11/29/loading-loading-loading-microsoft-reveals-why-windows-11s-file-explorer-kept-hanging-and-says-it-now-opens-substantially-faster/) y dice haber eliminado cerca del 80 % de las causas. Han tardado años. Con el código abierto, sospecho que alguien habría enviado un parche mucho antes.

## En qué gana cada uno

**Windows gana en compatibilidad.** Conectas algo y funciona. Los fabricantes hacen primero el driver para Windows, los juegos salen para Windows y el programa de gestión de la empresa, ese de 2009 que nadie se atreve a tocar, también es de Windows.

**macOS gana en integración.** Es limpio, eficiente y coherente, y por eso domina en buena parte del diseño y la música. El precio es que solo funciona donde Apple decide. Puede que sea el sistema mejor acabado, pero no puedo instalarlo en mi PC.

**Linux gana en libertad.** Va en un portátil viejo, en un servidor o en una consola, y lo cambias de arriba abajo. A cambio, a veces te toca arreglarlo a ti. Ya escribí sobre eso en [El dilema de Linux](/es/post/el-dilema-de-linux).

Los números de noviembre de 2026 dicen algo parecido:

| Sistema | Escritorio ([StatCounter](https://gs.statcounter.com/os-market-share/desktop/worldwide)) | Steam ([Valve](https://store.steampowered.com/hwsurvey/)) |
| --- | --- | --- |
| Windows | 76 % | 93,57 % |
| macOS | 16,1 % | 2,25 % |
| Linux | 6,12 % | 4,18 % |

Con todo el odio que recibe, Windows sigue siendo el rey. Que sea el más usado no significa que sea el mejor, claro. Viene instalado de serie, y eso pesa mucho.

## Imagina un Windows abierto

Ahora coge esa compatibilidad y añádele lo mejor de Linux:

- Eliges qué instalas. ¿Solo juegos? Fuera todo lo demás.
- Cambias el Explorador por otro, y el sistema lo trata como propio.
- Cualquiera puede comprobar qué datos se envían y a dónde.
- Un equipo de 2017 sigue recibiendo soporte porque hay una comunidad que lo mantiene.
- Aparecen versiones de Windows igual que hoy hay distros: una para jugar, otra para empresas, otra mínima.

Con eso, creo que sería el número uno sin discusión. No porque ganase en cada apartado, sino porque sería notable en todos.

## La parte que no me deja dormir tranquilo

Abrir el código no lo arregla todo, y hay dos pegas serias.

**La primera es que el odio a Windows no va solo de código.** Va de decisiones: los anuncios, la cuenta obligatoria, la IA metida en cada esquina. Un kernel abierto con las mismas decisiones encima seguiría siendo molesto. La diferencia es que alguien podría hacer una versión sin todo eso, y Microsoft tendría que competir con ella.

**La segunda es que la modularidad tiene un coste.** Windows es tan compatible, en parte, porque hay uno solo. Si mañana hubiera treinta Windows distintos, ¿para cuál haría el driver el fabricante? Es el problema que Linux conoce de sobra. Podríamos abrir Windows y cargarnos justo lo que lo hace fuerte.

Para mí, la clave estaría en el equilibrio: una base común, estable y abierta, y todo lo demás intercambiable.

## ¿Pasará algún día?

Entero, lo dudo mucho. Pero hay señales curiosas. En 2025 Microsoft [liberó casi todo el código de WSL](https://blogs.windows.com/windowsdeveloper/2025/05/19/the-windows-subsystem-for-linux-is-now-open-source/), la pieza que permite usar Linux dentro de Windows, y mantiene [su propia distribución de Linux](https://en.wikipedia.org/wiki/Azure_Linux). La empresa que en su día llamó cáncer a Linux hoy lo desarrolla.

También existe [ReactOS](https://reactos.org/), que intenta recrear un Windows libre desde cero. Lleva décadas en ello y sigue lejos de poder sustituirlo, lo que da una idea de lo difícil que es.

## Mi conclusión

Hoy, siendo realista, Windows es el que mejor me va. Linux es el que más me gusta. Y me molesta que no sean el mismo.

Un Windows abierto y modular no sería perfecto, pero se acercaría mucho a lo que busco: que funcione todo y que el ordenador siga siendo mío.

¿Y tú? Si mañana Windows fuese open source, ¿lo pondrías el primero, o el problema nunca fue el código?
