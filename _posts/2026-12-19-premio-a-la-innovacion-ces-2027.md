---
layout: posts
color-schema: red-dark
date: '2026-12-19 12:35 -0400'
published: true
superNews: false
superArticle: false
year: '2026'
title: "Premio a la Innovación CES® 2027"
image: >-
  https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/540x320/premio-a-la-innovacion-ces-2027-p.jpg
detail-image: >-
  https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/1024x680/premio-a-la-innovacion-ces-2027-g.jpg
categories:
    - Argentina
    - Chile
    - Colombia
    - Ecuador
    - México
    - Mexico
    - Panamá
    - Panama
    - Perú
    - Peru
    - Venezuela
tags:
  - Actualidad
week: '51'
takeaways:
  - "La solución UFS 5.0 de Samsung fue creada para superar ese desafío y ha sido nombrada homenajeada en los Premios a la Innovación CES en la antesala de CES 2027, la feria de tecnología de consumo más grande del mundo."
  - "Ser reconocidos con un Premio a la Innovación CES 2027 es profundamente significativo; valida nuestro salto tecnológico y nuestra innovación."
  - "El almacenamiento móvil evolucionará de ser un simple repositorio de datos a convertirse en un componente central que impulsa la experiencia del usuario al suministrar datos a las funciones de IA en tiempo real."
mentions: "@samsunglatin"
---
UFS 5.0: La primera solución de almacenamiento de próxima generación de la industria optimizada para la IA en el dispositivo 

A medida que la IA trasciende los centros de datos masivos y se integra en los smartphones y las PC que usamos a diario, las exigencias sobre la memoria se vuelven cada vez más especializadas. En entornos de Edge AI —donde el espacio físico y la capacidad de la batería son sumamente limitados—, la memoria debe cumplir en tres frentes a la vez: rendimiento ultraalto, bajo consumo energético y miniaturización extrema.

La solución UFS 5.0 de Samsung fue creada para superar ese desafío y ha sido nombrada homenajeada en los Premios a la Innovación CES en la antesala de CES 2027, la feria de tecnología de consumo más grande del mundo. Presentados por la Consumer Technology Association® (CTA), los Premios a la Innovación CES reconocen a los productos que demuestran una tecnología y un diseño sobresalientes.

En la primera entrega de nuestra serie de entrevistas que destaca a los semiconductores de Samsung homenajeados en los Premios a la Innovación CES, presentamos UFS 5.0, galardonada en la categoría de Dispositivos Móviles, Accesorios y Aplicaciones. Conversamos con Seungyong Shin (Equipo de Planificación de Productos), Kwanwoo Noh (Equipo de Desarrollo de Controladores), Chanho Jung (Líder de Equipo, Equipo de Ingeniería de Soluciones de Producto) y Gyeongtae Yu (Equipo de Desarrollo de Software) para analizar el proceso de desarrollo de UFS 5.0, los avances técnicos que la respaldan y el rumbo de la memoria en la era de la Edge AI.

P1. **Felicitaciones por ser nombrados homenajeados en los Premios a la Innovación CES. ¿Podrían presentar UFS 5.0 y explicar su papel en la era de la IA en el dispositivo?**

Seungyong Shin: UFS 5.0 es la solución de almacenamiento móvil de próxima generación de Samsung Semiconductor, diseñada para ofrecer un procesamiento de datos ultrarrápido y una alta eficiencia energética en smartphones, tablets y otros dispositivos móviles. Aumentamos significativamente el rendimiento de transferencia de datos al tiempo que optimizamos la eficiencia energética y logramos un tamaño más compacto, con el objetivo de elevar la experiencia del usuario en todos los entornos móviles, incluida la Edge AI.

Ser reconocidos con un Premio a la Innovación CES 2027 es profundamente significativo; valida nuestro salto tecnológico y nuestra innovación. Este logro es un testimonio de la dedicación del equipo para superar numerosas limitaciones durante el intenso proceso de desarrollo.

P2. **¿Qué impulsó el desarrollo de UFS 5.0 y cuáles fueron sus consideraciones más críticas?**

Kwanwoo Noh: Desde el inicio del desarrollo, observamos que la forma en que los smartphones utilizan los datos estaba cambiando rápidamente junto con la evolución de la IA. Mientras que antes la mayoría de las funciones de IA se procesaban en la nube, existe una tendencia creciente a ejecutar modelos de IA directamente en el dispositivo para procesar voz, imágenes y texto de manera local. En consecuencia, nos dimos cuenta de que contar con una tecnología de almacenamiento capaz de gestionar datos cada vez más complejos y diversos de forma eficiente se estaba volviendo fundamental.

El desafío principal era cómo aumentar las velocidades de transferencia de datos reduciendo al mismo tiempo el consumo energético. Lograr transferencias de alta velocidad mientras se gestionan la energía y el calor es difícil, y además de eso, tuvimos que minimizar el tamaño del producto para que encajara dentro del limitado espacio interno de un smartphone.

En última instancia, nuestra misión era cumplir tres requisitos simultáneamente: alto rendimiento, bajo consumo y miniaturización. Tras evaluar diversas posibilidades, nos centramos en una arquitectura¹ basada en PAM4, que duplica el ancho de banda de transmisión por carril sin aumentar la cantidad de conexiones físicas. Al implementar técnicas de control de optimización energética y desarrollar métodos de “Adaptación” para garantizar la estabilidad y compatibilidad de PAM4, pudimos hacer realidad UFS 5.0.

P3. **¿Cómo se compara UFS 5.0 con las generaciones anteriores en términos de rendimiento y eficiencia energética?**

Chanho Jung (TL): Lo que diferencia fundamentalmente a UFS 5.0 es que ha evolucionado más allá de un simple aumento de velocidad. Es una solución de almacenamiento de alto rendimiento y alta eficiencia optimizada para las características específicas de procesamiento de datos de la IA en el dispositivo.

Al aplicar la nueva tecnología de transmisión de alta velocidad basada en M-PHY, hemos más que duplicado el rendimiento de lectura y escritura secuencial en comparación con la generación anterior UFS 4.1. Hemos alcanzado velocidades de lectura secuencial de hasta 10,8 GB/s y velocidades de escritura secuencial de 9,5 GB/s. También mejoramos en más de 3,4 veces² el rendimiento de lectura aleatoria, esencial para acceder a datos dispersos en distintas ubicaciones. Dado que la IA en el dispositivo requiere cargar modelos de gran tamaño rápidamente mientras accede con frecuencia a datos diversos, este impulso en el rendimiento constituye una ventaja competitiva crítica que mejora la capacidad de respuesta de los servicios de IA y reduce los cuellos de botella en el procesamiento.

Para responder a las crecientes demandas de memoria de los modelos de IA más grandes, también desarrollamos una tecnología de almacenamiento de alta velocidad basada en celdas de un solo nivel (SLC). Esto minimiza la degradación del rendimiento causada por el movimiento frecuente de datos entre la memoria y el almacenamiento en entornos limitados, garantizando una ejecución estable de los servicios de IA. En cuanto a la eficiencia energética, logramos una mejora aproximada del 40 % respecto a la generación anterior. Al utilizar de manera más eficaz la energía requerida para la transmisión de alta velocidad, hemos incrementado la competitividad en entornos de IA móvil donde la duración de la batería y la gestión térmica son primordiales.

Por último, está la mejora visible en el tamaño del encapsulado. Redujimos sus dimensiones en un 16,7 % en comparación con la generación anterior, manteniendo capacidades de hasta 1 TB. Esto permite un aprovechamiento mucho más eficiente del espacio limitado dentro de los dispositivos.

P4. **¿Qué tecnologías clave hicieron posibles estos avances y qué distingue su enfoque de diseño?**

Kwanwoo Noh y Gyeongtae Yu: La esencia de UFS 5.0 radica en lograr alta velocidad, eficiencia energética y un rendimiento tangible en cargas de trabajo de IA. Partimos de los estándares de interfaz de próxima generación M-PHY 6.0³ y UniPro 3.0, incorporando nuestras propias tecnologías patentadas de diseño y software.

M-PHY es la tecnología de comunicación física que convierte los datos en señales eléctricas. Para UFS 5.0, aplicamos el diseño M-PHY patentado de Samsung y una arquitectura optimizada de transmisión de señales PAM4 para mover grandes volúmenes de datos entre el almacenamiento y el procesador de manera eficiente.

Mientras que el método tradicional NRZ transmite solo 1 bit por señal, PAM4 puede transportar 2 bits de información en una sola señal eléctrica. Esto nos permite duplicar el rendimiento de datos sin incrementar el número de carriles físicos, alcanzando una tasa de transferencia máxima de 48 Gbps por carril. A medida que aumenta la velocidad, la reducción de errores se vuelve vital; ahí es donde UniPro 3.0 desempeña un papel clave. Gestiona el proceso de transferencia de datos con mayor eficiencia y refuerza las funciones de detección y corrección de errores para garantizar una comunicación estable de alta velocidad. Además, incorporamos compatibilidad con la tecnología EQTR (TX Equalization Training), que identifica y ajusta las condiciones óptimas de transmisión de señal para minimizar la distorsión durante las transferencias de alta velocidad.

Sin embargo, aumentar la velocidad de la interfaz fue solo la mitad de la batalla; también teníamos que garantizar que los usuarios pudieran percibir realmente esta velocidad durante las cargas de trabajo de IA. A medida que los modelos de IA crecen, los pesos se distribuyen en espacios de direcciones masivos y la carga de modelos implica lecturas aleatorias repetidas y a gran escala. Dado que el almacenamiento móvil (que no utiliza DRAM) cuenta con una memoria integrada limitada para la traducción de direcciones, los búferes de tamaño fijo tienen dificultades para gestionar estos patrones. Implementamos tecnología de optimización basada en software para supervisar y administrar dinámicamente los recursos internos limitados en respuesta a las cargas de trabajo de IA en los entornos de los clientes, mejorando tanto el rendimiento percibido por el usuario como la eficiencia en el uso de recursos. Como resultado, el rendimiento de lectura aleatoria en rangos amplios de direcciones mejoró hasta 3,4 veces en comparación con UFS 4.1. Esta capacidad de asegurar un rendimiento real en cargas de trabajo de IA, sumada a interfaces de alta velocidad, es el verdadero factor diferenciador de UFS 5.0.

P5.** Implementar una tecnología nueva como esta debe haber sido todo un reto. ¿Cuál fue el mayor obstáculo técnico y cómo lo superaron?**

Kwanwoo Noh y Gyeongtae Yu: La parte más desafiante fue mantener una calidad de señal estable mientras aumentábamos significativamente las velocidades de transferencia de datos. PAM4 es muy adecuado para la transmisión de alta velocidad, pero es sumamente sensible a la distorsión y al ruido de la señal. Lograr un rendimiento estable en una amplia gama de condiciones operativas dentro del reducido espacio de un dispositivo móvil no fue tarea fácil.

También tuvimos que asegurar la compatibilidad con procesadores de aplicaciones (AP) que podían comportarse de manera distinta a las especificaciones estándar en entornos reales de producción masiva. Como el estándar por sí solo no era suficiente, analizamos las características operativas de diversos AP y desarrollamos estrategias de respuesta personalizadas. Asimismo, mejoramos el firmware para seleccionar la ecualización más adecuada según las condiciones del canal, garantizando un funcionamiento estable en diversos entornos.

El momento más memorable fue ver nuestro firmware mejorado funcionar a la perfección en una configuración que replicaba exactamente las condiciones de falla reportadas por un cliente. Fue increíblemente gratificante ver al equipo unirse para superar ese obstáculo.

Esta experiencia de perfeccionar el producto resolviendo los desafíos técnicos uno por uno fue invaluable.

Chanho Jung (TL): Debido a que estábamos desarrollando un producto pionero a nivel mundial, no existían procesadores de aplicaciones compatibles con la especificación UFS 5.0, lo que dificultaba verificar el rendimiento en un entorno host real. Para superarlo, colaboramos con fabricantes de AP mediante alianzas conjuntas (JV) desde el inicio mismo de la fase de desarrollo con el fin de construir proactivamente un entorno de verificación. Al aplicar diversas metodologías de verificación y técnicas de evaluación, nos centramos en ampliar el alcance de las pruebas para la nueva especificación y las condiciones operativas complejas.

Esto nos permitió identificar riesgos potenciales de forma temprana y verificar sistemáticamente el rendimiento y la confiabilidad del producto, sentando las bases para el primer producto UFS 5.0 del mundo.

P6. **¿Cuál es el mayor valor que UFS 5.0 ofrece a los clientes y usuarios, y cómo ven la evolución de la industria de la memoria a medida que avanza la Edge AI?**

Seungyong Shin: Para los usuarios, el mayor valor radica en poder utilizar funciones de IA de manera más rápida y natural. Por ejemplo, la IA agéntica, que actúa como un asistente personal en el smartphone, está cobrando cada vez mayor relevancia. Cuando un usuario pide: “Resume lo que hice el otoño pasado”, el dispositivo debe cargar el modelo de IA y los datos necesarios desde el almacenamiento hacia la memoria. Las velocidades de transferencia de datos más rápidas reducen directamente los tiempos de carga del modelo y aumentan la capacidad de respuesta de la IA. Combinado con una alta eficiencia energética, esto reduce la exigencia sobre la duración de la batería, permitiendo a los clientes ofrecer experiencias de IA móvil más sofisticadas.

A medida que evolucione la Edge AI, el almacenamiento móvil será aún más crítico. La IA está pasando de simples preguntas y respuestas a comprender la intención del usuario y realizar tareas complejas. Conforme la IA multimodal (que utiliza voz, imagen y video simultáneamente) se vuelva más avanzada, los modelos y datos empleados dentro del dispositivo serán cada vez más diversos y complejos. Eso hace que el rendimiento y la eficiencia del almacenamiento para cargar y guardar estos datos rápidamente sean primordiales. El almacenamiento móvil evolucionará de ser un simple repositorio de datos a convertirse en un componente central que impulsa la experiencia del usuario al suministrar datos a las funciones de IA en tiempo real. Esperamos que UFS 5.0 contribuya significativamente a ampliar las posibilidades de la IA móvil de próxima generación.

Hemos explorado los antecedentes de desarrollo, las innovaciones técnicas y la intensa dedicación detrás de UFS 5.0. A medida que la IA trasciende los centros de datos para integrarse en nuestra vida cotidiana, crece la importancia de un almacenamiento móvil capaz de gestionar datos con rapidez y eficiencia. En este panorama en constante evolución, UFS 5.0 —que logra simultáneamente alto rendimiento, bajo consumo y miniaturización— se perfila como una tecnología fundamental para respaldar la próxima generación de experiencias de IA móvil. Esperamos ver cómo UFS 5.0 transformará la experiencia de los usuarios y abrirá nuevas posibilidades en la era de la Edge AI.

![](https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/540x320/premio-a-la-innovacion-ces-2027-p.jpg)

<table style="height: 42px;" width="569">
<tbody>
<tr>
<td style="text-align: justify;"><sub><strong>Somos ITNEWS.LAT, y nuestras noticias también son publicadas a través de nuestra cuenta en Twitter <a href="https://twitter.com/itnewslat?lang=es"> @ITNEWSLAT</a> o INSTAGRAM <a href="https://www.instagram.com/itnewslat/">@ITNEWSLAT</a> y en las aplicaciones como <a href="https://itnews.lat/app">nuestra APP</a> y <a href="https://squidapp.co/en/">SQUID</a></strong></sub></td>
</tr>
</tbody>
</table>

<img src="https://tracker.metricool.com/c3po.jpg?hash=56f88a41e39ab42c063cc51676587a04"/>
