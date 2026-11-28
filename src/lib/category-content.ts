/**
 * Contenido editorial de las páginas de categoría.
 *
 * Cada categoría ya tiene URL propia e ItemList, pero antes era solo una
 * grilla: no respondía preguntas ni daba criterios de elección. Este archivo
 * agrega respuesta rápida, guía y FAQ desde información verificable del
 * catálogo. No se inventan beneficios médicos ni dosis.
 */
export type CategoryContent = {
  answer: string;
  intro: string;
  tips: Array<[string, string]>;
  faq: Array<[string, string]>;
  guide?: string;
  goal?: string;
};

export const CATEGORY_CONTENT: Record<string, CategoryContent> = {
  proteinas: {
    answer:
      'Elige según tu objetivo y tolerancia: la whey de suero es la opción habitual para recuperar músculo después de entrenar; la proteína vegana de soya y arveja es la alternativa si no consumes lácteos. Todas se preparan con agua o leche y se pueden usar como snack proteico.',
    intro:
      'En esta categoría encontrarás whey protein concentrado, proteínas veganas y fórmulas con aportes adicionales. El precio varía según el formato (desde 1 kg hasta 5 lb), la marca y si la fórmula incluye lactasa, colágeno o vitaminas. Puedes compararlas todas aquí y llevarlas a una estación de Metro o a tu domicilio.',
    tips: [
      [
        'Whey o vegana',
        'La whey aporta proteína de suero de leche y suele disolverse fácil. La vegana usa proteínas de origen vegetal y es la opción para quienes evitan lácteos. Revisa la sección de ingredientes de cada ficha.',
      ],
      [
        'Formato y rendimiento',
        'Un envase de 1 kg rinde unas 25–30 porciones si usas 35–40 g. Un formato de 5 lb rinde más por porción, pero cuesta más al inicio. Calcula tu consumo semanal antes de elegir.',
      ],
      [
        'Tolerancia a la lactosa',
        'Algunas fórmulas declaran lactasa añadida o "aptas para intolerantes". Si tienes dudas, revisa la ficha del producto y consulta a un profesional.',
      ],
    ],
    faq: [
      [
        '¿Qué proteína elegir: whey o vegana?',
        'Whey si consumas lácteos y buscas una opción con perfil completo de aminoácidos; vegana si no consumes leche o prefieres una fórmula de origen vegetal. En ambos casos revisa la lista de ingredientes y elige un sabor que te guste, porque la constancia depende de que la uses.',
      ],
      [
        '¿Cuánto cuesta un kilo de whey en Chile?',
        'En nuestro catálogo los formatos de 1 kg parten desde $16.000 CLP. Hay opciones veganas y fórmulas con lactasa o colágeno que tienen otro precio. El valor final depende del producto y de si hay promociones vigentes.',
      ],
      [
        '¿Cómo se toma la proteína en polvo?',
        'La mayoría se prepara con 200–250 ml de agua fría o leche descremada, una porción después de entrenar o como refuerzo proteico durante el día. Cada ficha indica su porción exacta en «Modo de uso».',
      ],
      [
        '¿Puedo combinarla con creatina?',
        'Sí,son usos distintos: la proteína aporta aminoácidos y la creatina se usa para rendimiento. Revisa el modo de uso de cada producto y, si tienes una condición médica, consulta a un profesional.',
      ],
    ],
    guide: 'que-proteina-elegir',
    goal: 'ganancia-muscular',
  },

  creatinas: {
    answer:
      'Para empezar, la creatina monohidratada es la forma más usada y estudiada. La dosis habitual de mantenimiento es de 5 g al día; con un envase de 300 g tienes unas 60 porciones y con uno de 1 kg unas 200. No requiere ciclado y se puede mezclar con agua, jugo o tu proteína.',
    intro:
      'Aquí reunimos creatina monohidratada pura en presentaciones de 300 g y 1 kg. Todas declaran su contenido por porción en la ficha. Si entrenas fuerza o alto volumen, revisa cuánto te durará cada envase antes de decidir entre el formato chico o el grande.',
    tips: [
      [
        '300 g o 1 kg',
        'Un envase de 300 g rinde unas 60 porciones de 5 g (unos dos meses). El de 1 kg rinde 200 porciones (más de seis meses) y sale más barato por porción, pero requiere mayor desembolso inicial.',
      ],
      [
        'Carga opcional',
        'Algunas fichas indican una fase de carga opcional de 20 g diarios durante 5–7 días. Si no quieres hacerla, la misma ficha describe la alternativa de 5 g diarios desde el inicio.',
      ],
      [
        'Pureza',
        'Busca productos que declaren 100% creatina monohidratada, sin saborizantes ni rellenos. La lista de ingredientes de cada ficha lo indica.',
      ],
    ],
    faq: [
      [
        '¿Qué creatina comprar: 300 g o 1 kg?',
        'Si es tu primera compra o quieres probar, el formato de 300 g tiene menor costo inicial. Si ya sabes que la usarás a diario, el envase de 1 kg rinde 200 porciones y conviene más por porción.',
      ],
      [
        '¿Cómo se toma la creatina?',
        'La referencia habitual es 5 g al día disueltos en agua u otra bebida. Algunas fichas incluyen una fase de carga opcional. Sigue siempre la indicación del envase y consulta a un profesional si tienes una condición médica.',
      ],
      [
        '¿Se puede mezclar con whey?',
        'Sí, se puede añadir la porción de creatina a tu batido de proteína. Es una forma práctica de tomarla junto con la recuperación posterior al entrenamiento.',
      ],
      [
        '¿Necesita ciclado?',
        'Las fichas de nuestros productos no indican ciclado obligatorio: se usa de forma continua mientras se mantenga el entrenamiento. Si tomas medicamentos o tienes dudas, consulta a un profesional de la salud.',
      ],
    ],
    guide: 'creatina-guia-completa',
    goal: 'fuerza',
  },

  rendimiento: {
    answer:
      'Para entrenamientos de alta intensidad, esta categoría reúne óxido nítrico, L-citrulina, L-arginina, BCAA y fórmulas con cafeína. Si buscas "pump" y flujo sanguíneo, revisa óxido nítrico o L-citrulina; si quieres recuperación entre series, mira los aminoácidos. Todos se entregan en Santiago.',
    intro:
      'Los suplementos de rendimiento se usan alrededor del entrenamiento: antes, durante o después. Aquí puedes comparar dosis declaradas, número de cápsulas y si la fórmula incluye estimulantes. Lee cada ficha para elegir según tu rutina y tolerancia a la cafeína.',
    tips: [
      [
        'Óxido nítrico vs L-citrulina',
        'Ambos se usan para el "pump" y el flujo sanguíneo durante el entrenamiento. El óxido nítrico en cápsulas suele tomarse antes de entrenar; la L-citrulina también se usa como apoyo en sesiones de fuerza. Compara las dosis declaradas de cada ficha.',
      ],
      [
        'Con o sin cafeína',
        'Revisa la lista de ingredientes: algunos productos incluyen cafeína y otros no. Si entrenas tarde o eres sensible a los estimulantes, prefiere los que no la declaran.',
      ],
      [
        'Se pueden combinar',
        'Es común combinar un pre-entreno o aminoácidos con creatina. Cada producto tiene su propio modo de uso: respeta las porciones y no dupliques estimulantes.',
      ],
    ],
    faq: [
      [
        '¿Qué suplemento da más "pump"?',
        'Los productos con óxido nítrico y L-citrulina son los que se usan con ese objetivo. La respuesta depende de cada persona, del entrenamiento y de la dosis declarada. Revisa las fichas y elige el que se ajuste a tu rutina.',
      ],
      [
        '¿Cuándo se toma el óxido nítrico?',
        'Las fichas suelen indicar tomarlo antes de entrenar, con agua. La hora exacta y la cantidad están en el «Modo de uso» de cada producto.',
      ],
      [
        '¿Puedo combinarlo con creatina?',
        'Sí, son categorías distintas y se usan en momentos diferentes del entrenamiento. No dupliques cafeína si el producto que eliges ya la contiene.',
      ],
      [
        '¿Hay opciones sin cafeína?',
        'Sí. Revisa la sección de ingredientes de cada ficha: ahí se declara si la fórmula contiene cafeína. Si tienes dudas, escríbenos por WhatsApp antes de comprar.',
      ],
    ],
    guide: 'stack-suplementos',
    goal: 'rendimiento',
  },

  bienestar: {
    answer:
      'Esta categoría reúne omega 3 (normal y vegetal), adaptógenos como ashwagandha y shilajit, colágeno, berberina y extractos naturales. Se usan como apoyo al día a día, no como reemplazo de una alimentación equilibrada. Si estás embarazada, en lactancia o tomas medicamentos, consulta a un profesional antes de usarlos.',
    intro:
      'Aquí encontrarás fórmulas en cápsulas y softgel para distintos objetivos de bienestar. Todas declaran su contenido por porción y la mayoría entrega entre 30 y 90 días de uso. Compara presentaciones y precios antes de elegir.',
    tips: [
      [
        'Omega 3: pescado o vegetal',
        'El omega 3 premium declara EPA y DHA de origen marino. El Omega Veggie es la alternativa vegetal. Elige según tu dieta y revisa la ficha si tienes alergia al pescado.',
      ],
      [
        'Adaptógenos',
        'Ashwagandha, shilajit, melena de león y cola de pavo son extractos vegetales o fúngicos usados como apoyo. No sustituyen tratamiento médico ni una dieta equilibrada.',
      ],
      [
        'Precauciones',
        'Si estás embarazada, en lactancia, tomas medicamentos o tienes una condición médica, consulta a un profesional. Suspende el uso ante cualquier reacción adversa.',
      ],
    ],
    faq: [
      [
        '¿Qué suplementos de bienestar tienen?',
        'Tenemos omega 3, omega vegetal, ashwagandha, shilajit, berberina, colágeno hidrolizado, melena de león, cola de pavo, aceite de orégano, resveratrol con NMN y fórmulas naturales. Puedes filtrar por marca dentro del catálogo.',
      ],
      [
        '¿Omega 3 o Omega Veggie?',
        'El omega 3 premium declara EPA y DHA de pescado; el Omega Veggie usa una fuente vegetal. Si evitas productos de origen animal o tienes alergia al pescado, revisa la ficha del vegetal.',
      ],
      [
        '¿Cuánto dura un envase?',
        'Depende del producto: la mayoría declara entre 30 y 90 días según la porción diaria. Cada ficha indica la presentación y el modo de uso para que lo calcules.',
      ],
      [
        '¿Puedo tomarlos si estoy embarazada?',
        'No lo recomendamos sin supervisión. Si estás embarazada, en lactancia o tomas medicamentos, consulta a un profesional de la salud antes de usar cualquier suplemento.',
      ],
    ],
    guide: 'como-saber-si-un-suplemento-es-original',
    goal: 'bienestar',
  },

  'control-peso': {
    answer:
      'Los productos de control de peso se usan como apoyo a una alimentación equilibrada y actividad física, nunca como reemplazo. Aquí hay quemadores termogénicos con cafeína, L-carnitina y fórmulas keto. Revisa la lista de ingredientes si eres sensible a los estimulantes.',
    intro:
      'Compara dosis diarias, cantidad de cápsulas y duración de cada envase. Si un producto declara cafeína, evítalo cerca de la hora de dormir. Para dudas sobre tu situación particular, consulta a un profesional.',
    tips: [
      [
        'Quemador con cafeína',
        'El Lipo 9 declara cafeína y té verde, además de otros ingredientes. Si eres sensible a estimulantes, revisa bien la ficha y consulta antes de usarlo.',
      ],
      [
        'L-carnitina',
        'Se usa como apoyo en rutinas de ejercicio y alimentación. No funciona por sí sola: revisa el modo de uso y combínala con hábitos sostenibles.',
      ],
      [
        'Expectativas reales',
        'Ningún suplemento sustituye una dieta equilibrada ni el movimiento. Úsalos como complemento y consulta si tomas medicamentos.',
      ],
    ],
    faq: [
      [
        '¿Qué quemador de grasa elegir?',
        'Depende de tu tolerancia a los estimulantes: Lipo 9 declara cafeína y té verde, mientras que otras fórmulas no la incluyen. Revisa la lista de ingredientes de cada ficha antes de decidir.',
      ],
      [
        '¿La L-carnitina funciona sin ejercicio?',
        'Se usa como apoyo junto a alimentación y actividad física. No reemplaza esos hábitos y los resultados varían entre personas.',
      ],
      [
        '¿Cuánto dura el envase?',
        'Cada ficha declara el número de cápsulas y la porción diaria. Con esos dos datos puedes calcular los días de uso antes de comprar.',
      ],
      [
        '¿Requieren ciclado?',
        'Revisa el modo de uso de cada producto: ahí se indica si hay una pausa recomendada. Si tienes dudas, consulta a un profesional de la salud.',
      ],
    ],
    guide: 'stack-suplementos',
    goal: 'control-peso',
  },

  vitaminas: {
    answer:
      'Tenemos multivitamínicos femeninos y masculinos, además de vitamina C 1000 mg en cápsulas neutras (no ácidas). Se toman con alimentos y agua, siguiendo la porción del envase. Si tomas medicamentos o tienes una condición médica, consulta a un profesional.',
    intro:
      'Las vitaminas se usan para completar requerimientos diarios, no para sustituir una dieta variada. Aquí puedes comparar presentaciones de 60 y 90 cápsulas, con duraciones de uno a tres meses según la ficha.',
    tips: [
      [
        'Woman vs Men',
        'Vitamins Woman y Vitamins Men son fórmulas distintas con 60 cápsulas cada una. Elige la que corresponda a tus necesidades y revisa la lista de nutrientes en la ficha.',
      ],
      [
        'Vitamina C no ácida',
        'La Vitamina C 1000mg declara ser neutra / no ácida y viene en envase de 90 cápsulas (3 meses). Es una opción para quienes prefieren evitar la acidez de la vitamina C común.',
      ],
      [
        'Con alimentos',
        'La mayoría de estos productos se toma junto con las comidas y agua. Sigue la porción indicada en el envase.',
      ],
    ],
    faq: [
      [
        '¿Vitamins Woman o Vitamins Men?',
        'Son fórmulas distintas para necesidades diferentes, ambas en envases de 60 cápsulas. Compara la tabla de nutrientes de cada ficha y elige la que se ajuste a ti.',
      ],
      [
        '¿Qué significa "vitamina C neutra o no ácida"?',
        'Es una presentación de vitamina C formulada para evitar la acidez del ácido ascórbico habitual. La ficha declara 1000 mg por porción y 90 cápsulas.',
      ],
      [
        '¿Cuándo se toman las vitaminas?',
        'Por lo general se consumen con una comida y un vaso de agua. La porción exacta está en el «Modo de uso» de cada producto.',
      ],
      [
        '¿Puedo tomarlas si estoy embarazada?',
        'Consulta a tu profesional de salud antes de usar cualquier suplemento durante el embarazo o la lactancia.',
      ],
    ],
    guide: 'como-saber-si-un-suplemento-es-original',
    goal: 'salud',
  },

  minerales: {
    answer:
      'La categoría de minerales reúne fórmulas como ZMA, que combinan zinc, magnesio y vitamina B6 en cápsulas. Se usan como apoyo a la recuperación y al descanso, junto con una alimentación equilibrada. Revisa la ficha para conocer dosis y duración del envase.',
    intro:
      'Por ahora tenemos un producto en esta categoría: FNL ZMA Bestial, en envase de 90 cápsulas. Si buscas otros minerales o adaptógenos, revisa también la categoría Bienestar.',
    tips: [
      [
        'Qué es ZMA',
        'ZMA es una combinación de zinc, magnesio y vitamina B6. Cada ficha declara su composición exacta y la porción diaria.',
      ],
      [
        'Cuándo tomarlo',
        'La mayoría de estas fórmulas se consume después de entrenar o antes de dormir. Sigue la indicación del envase.',
      ],
    ],
    faq: [
      [
        '¿Qué es ZMA y para qué se usa?',
        'Es una combinación de zinc, magnesio y vitamina B6 que se usa como apoyo a la recuperación y al descanso. No sustituye una dieta equilibrada ni tratamiento médico.',
      ],
      [
        '¿Se toma con alimentos?',
        'Revisa el «Modo de uso» del producto: ahí se indica si conviene tomarlo con comida o antes de dormir, y la cantidad por porción.',
      ],
      [
        '¿Cuánto dura el envase?',
        'El envase de FNL ZMA Bestial trae 90 cápsulas. La duración depende de la porción diaria indicada en la ficha.',
      ],
    ],
    guide: 'donde-comprar-suplementos-santiago',
    goal: 'salud',
  },

  accesorios: {
    answer:
      'En accesorios tenemos la botella Keep Sport Shaker de 700 ml, con cierre anti-derrame para llevar agua o batidos. Es un producto surtido: el color o diseño puede variar, así que puedes indicar tu preferencia en los comentarios del pedido.',
    intro:
      'Un shaker facilita preparar tus batidos fuera de casa. Esta botella tiene 700 ml de capacidad y cierre anti-derrame. Si además buscas proteína para preparar, revisa la categoría Proteínas.',
    tips: [
      [
        'Capacidad',
        '700 ml alcanzan para una porción de proteína con agua o leche y aún deja espacio para hielo.',
      ],
      [
        'Surtido',
        'El producto se vende como surtido: el diseño puede variar según disponibilidad. Indica tu preferencia al hacer el pedido y te confirmamos por WhatsApp.',
      ],
    ],
    faq: [
      [
        '¿Qué capacidad tiene el shaker?',
        'La botella Keep Sport Shaker tiene 700 ml y cierre anti-derrame. Sirve para agua, batidos proteicos y otras bebidas.',
      ],
      [
        '¿Puedo elegir el color?',
        'El producto se vende como surtido, así que el diseño puede variar. Escríbenos tu preferencia en los comentarios del pedido y la coordinamos por WhatsApp.',
      ],
      [
        '¿Cómo se limpia?',
        'Lávalo antes del primer uso y después de cada preparación con agua y jabón. Revisa las indicaciones del fabricante en el envase.',
      ],
    ],
    guide: 'donde-comprar-suplementos-santiago',
  },
};

export function getCategoryContent(key: string): CategoryContent | undefined {
  return CATEGORY_CONTENT[key];
}
