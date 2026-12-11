/* ============================================================================
   Contenido extra: Sobre nosotros, Proyectos y Guías (EN + ES).
   Solo datos verificables de la web; sin precios, licencias ni años.
   Edita aquí y ejecuta:  node tools/build-pages.mjs
   ============================================================================ */
const PH = "+1 917-861-1492";
export const DATE = "2026-12-11";

/* sec: [{h, p:[...], ul:[...]}]  ·  links: rutas a servicios (se resuelven en el generador) */
export const about = {
  en: { slug: "about", title: "About FBG Wood Flooring Corp. | Bronx, NY Flooring Contractor",
    desc: "FBG Wood Flooring Corp. is a family owned and operated flooring company in the Bronx, NY. Hardwood and vinyl installation, sanding, refinishing and repair. Free estimates.",
    eb: "About us", h1: "About FBG Wood Flooring Corp.",
    lead: "We are a family owned and operated flooring company based in the Bronx, New York, serving residential and commercial customers across New York and New Jersey.",
    sec: [
      { h: "What we do", p: ["We install, sand, refinish and repair hardwood and vinyl floors, and we also offer buffing and wood staining."], svc: true },
      { h: "Where we work", p: ["Our home base is the Bronx. We also serve Queens, Manhattan, Pelham Manor, Eastchester and nearby communities in New York, and Fort Lee, Tenafly and Edgewater in New Jersey. Contact us to confirm availability at your address."] },
      { h: "Hours", p: ["Monday to Friday 8:00 AM to 5:00 PM, Saturday 9:00 AM to 3:00 PM. Closed on Sundays."] },
      { h: "How we work", p: ["Every project starts with a free estimate. We look at the floor, talk through your goals, budget and timeline, and explain the options before any work begins."] }
    ] },
  es: { slug: "es/nosotros", title: "Sobre FBG Wood Flooring Corp. | Contratista de pisos en el Bronx, NY",
    desc: "FBG Wood Flooring Corp. es una empresa familiar de pisos en el Bronx, NY. Instalación de madera y vinilo, lijado, restauración y reparación. Presupuestos gratis.",
    eb: "Sobre nosotros", h1: "Sobre FBG Wood Flooring Corp.",
    lead: "Somos una empresa familiar de pisos con base en el Bronx, Nueva York, que atiende a clientes residenciales y comerciales en Nueva York y Nueva Jersey.",
    sec: [
      { h: "Lo que hacemos", p: ["Instalamos, lijamos, restauramos y reparamos pisos de madera y vinilo, y también ofrecemos pulido y teñido de madera."], svc: true },
      { h: "Dónde trabajamos", p: ["Nuestra base es el Bronx. También atendemos Queens, Manhattan, Pelham Manor, Eastchester y comunidades cercanas de Nueva York, y Fort Lee, Tenafly y Edgewater en Nueva Jersey. Contáctanos para confirmar la disponibilidad en tu dirección."] },
      { h: "Horario", p: ["De lunes a viernes de 8:00 a 17:00 y sábados de 9:00 a 15:00. Domingos cerrado."] },
      { h: "Cómo trabajamos", p: ["Todo proyecto empieza con un presupuesto gratis. Vemos el piso, hablamos de tus objetivos, presupuesto y tiempos, y te explicamos las opciones antes de empezar."] }
    ] }
};

/* fotos: [nº, alt EN, alt ES] */
export const projects = {
  photos: [
    ["04", "Herringbone hardwood floor", "Piso de madera en espiga"],
    ["06", "Hardwood parquet floor", "Piso de parquet de madera"],
    ["13", "Parquet floor with a border", "Piso de parquet con borde"],
    ["16", "Hardwood parquet pattern", "Diseño de parquet de madera"],
    ["24", "Patterned hardwood floor with a decorative border", "Piso de madera con diseño y borde decorativo"],
    ["27", "Hardwood floor with decorative inlays", "Piso de madera con incrustaciones decorativas"],
    ["17", "Stained hardwood floor with a glossy finish", "Piso de madera teñido con acabado brillante"],
    ["19", "Refinished hardwood floor with a glossy finish", "Piso de madera restaurado con acabado brillante"],
    ["03", "Floor sanding machine on a hardwood floor", "Lijadora de pisos sobre madera"],
    ["22", "Sanding a patterned hardwood floor", "Lijado de un piso de madera con diseño"],
    ["29", "Hardwood floor prepared for restoration", "Piso de madera preparado para restauración"],
    ["31", "Wood floor during restoration", "Piso de madera durante la restauración"],
    ["08", "Herringbone hardwood floor beside a staircase", "Piso de madera en espiga junto a una escalera"],
    ["15", "Restored hardwood floor with a decorative inlay", "Piso de madera restaurado con incrustación decorativa"]
  ],
  en: { slug: "projects", title: "Hardwood Floor Projects | FBG Wood Flooring Corp., Bronx NY",
    desc: "Photos of hardwood floors installed, sanded, refinished and restored by FBG Wood Flooring Corp. in the Bronx and New York City.",
    eb: "Projects", h1: "Our hardwood floor projects",
    lead: "A selection of floors we have installed, sanded, refinished and restored. Want something similar? Ask for a free estimate." },
  es: { slug: "es/proyectos", title: "Proyectos de pisos de madera | FBG Wood Flooring Corp., Bronx NY",
    desc: "Fotos de pisos de madera instalados, lijados, restaurados y reparados por FBG Wood Flooring Corp. en el Bronx y Nueva York.",
    eb: "Proyectos", h1: "Nuestros proyectos de pisos de madera",
    lead: "Una selección de pisos que hemos instalado, lijado y restaurado. ¿Quieres algo parecido? Pide un presupuesto gratis." }
};

export const guidesIndex = {
  en: { slug: "guides", title: "Hardwood Flooring Guides | FBG Wood Flooring Corp.", desc: "Plain-language guides on hardwood floors: solid vs engineered, refinishing vs replacing, and what to expect from floor sanding.", eb: "Guides", h1: "Hardwood flooring guides", lead: "Short, practical answers to common questions about hardwood floors." },
  es: { slug: "es/guias", title: "Guías de pisos de madera | FBG Wood Flooring Corp.", desc: "Guías claras sobre pisos de madera: sólida o de ingeniería, restaurar o reemplazar y qué esperar del lijado de pisos.", eb: "Guías", h1: "Guías de pisos de madera", lead: "Respuestas breves y prácticas a las preguntas más comunes sobre pisos de madera." }
};

export const guides = [
  { id: "solid-vs-engineered",
    en: { slug: "guides/solid-vs-engineered-hardwood", nav: "Solid vs engineered hardwood",
      title: "Solid vs Engineered Hardwood Flooring: How to Choose | FBG Wood Flooring",
      desc: "What is the difference between solid and engineered hardwood floors, and how do you choose? A plain-language guide from FBG Wood Flooring Corp. in the Bronx, NY.",
      h1: "Solid vs engineered hardwood: how to choose",
      lead: "Both are real wood. The right one depends on where the floor goes, what is underneath it and how you plan to use it.",
      sec: [
        { h: "What is solid hardwood?", p: ["Solid hardwood is a single piece of wood from top to bottom. Because the wood is thick, it can usually be sanded and refinished more than once over the life of the floor."] },
        { h: "What is engineered hardwood?", p: ["Engineered hardwood has a top layer of real wood bonded to several layers of wood or plywood underneath. This construction is generally more stable when humidity and temperature change."] },
        { h: "How to choose", ul: ["Subfloor: some products are meant for wood subfloors, others can go over concrete. Always check the manufacturer's installation instructions.", "Humidity: wood moves with humidity. Engineered products are often chosen where conditions vary more.", "Refinishing: how many times a floor can be sanded depends on the thickness of its wood layer. Ask before you buy.", "Look and feel: both can offer many species, colours and finishes."] },
        { h: "Not sure which one fits your space?", p: ["We look at the room, the subfloor and how the space is used before recommending a material. Estimates are free."] }
      ],
      faq: [["Can engineered hardwood be refinished?", "Sometimes. It depends on the thickness of the real-wood top layer. Check the product details or ask us during your estimate."], ["Is one better than the other?", "Neither is better in every case. The right choice depends on the subfloor, the room and your priorities."]],
      rel: ["hardwood-install", "sanding"] },
    es: { slug: "es/guias/madera-solida-vs-ingenieria", nav: "Madera sólida o de ingeniería",
      title: "Madera sólida o de ingeniería: cómo elegir | FBG Wood Flooring",
      desc: "¿Cuál es la diferencia entre pisos de madera sólida y de ingeniería, y cómo elegir? Guía clara de FBG Wood Flooring Corp. en el Bronx, NY.",
      h1: "Madera sólida o de ingeniería: cómo elegir",
      lead: "Las dos son madera real. La correcta depende de dónde va el piso, qué hay debajo y cómo vas a usar el espacio.",
      sec: [
        { h: "¿Qué es la madera sólida?", p: ["La madera sólida es una sola pieza de madera de arriba abajo. Como es gruesa, normalmente se puede lijar y restaurar más de una vez durante la vida del piso."] },
        { h: "¿Qué es la madera de ingeniería?", p: ["La de ingeniería tiene una capa superior de madera real unida a varias capas de madera o contrachapado por debajo. Esta construcción suele ser más estable cuando cambian la humedad y la temperatura."] },
        { h: "Cómo elegir", ul: ["Base: algunos productos son para bases de madera y otros pueden ir sobre concreto. Revisa siempre las instrucciones de instalación del fabricante.", "Humedad: la madera se mueve con la humedad. Los productos de ingeniería suelen elegirse donde las condiciones varían más.", "Restauración: cuántas veces se puede lijar un piso depende del grosor de su capa de madera. Pregunta antes de comprar.", "Aspecto: ambas opciones ofrecen muchas especies, colores y acabados."] },
        { h: "¿No sabes cuál conviene a tu espacio?", p: ["Revisamos el cuarto, la base y el uso del espacio antes de recomendar un material. El presupuesto es gratis."] }
      ],
      faq: [["¿Se puede restaurar la madera de ingeniería?", "A veces. Depende del grosor de la capa superior de madera real. Revisa los datos del producto o pregúntanos durante tu presupuesto."], ["¿Una es mejor que la otra?", "Ninguna es mejor en todos los casos. La elección depende de la base, del cuarto y de tus prioridades."]],
      rel: ["hardwood-install", "sanding"] } },
  { id: "refinish-or-replace",
    en: { slug: "guides/refinish-or-replace-hardwood-floors", nav: "Refinish or replace?",
      title: "Refinish or Replace Hardwood Floors? | FBG Wood Flooring Corp.",
      desc: "How to tell whether your hardwood floor can be sanded and refinished or needs repair or replacement. A practical guide from FBG Wood Flooring Corp., Bronx NY.",
      h1: "Refinish or replace your hardwood floor?",
      lead: "Many worn floors can be restored without replacing them. Here is how to think about it.",
      sec: [
        { h: "When refinishing usually makes sense", ul: ["Surface scratches and a dull or worn finish.", "Fading or uneven colour.", "You want to change the stain colour.", "The boards are solid and in generally good condition."] },
        { h: "When repair or replacement may be needed", ul: ["Boards damaged by water or moisture.", "Loose, lifted or badly warped boards.", "Deep damage that sanding cannot remove.", "A floor whose wood layer has already been sanded thin."] },
        { h: "Often it is both", p: ["Many projects combine repairs to a few boards with a full sanding and new finish, so the whole floor looks uniform."] },
        { h: "Get a professional opinion", p: ["The best way to know is to have the floor inspected. We assess it during your free estimate and tell you what is realistic."] }
      ],
      faq: [["Can scratches be sanded out?", "Surface scratches usually can. Deep gouges may need repair as well."], ["Can I change the colour of my floor?", "Yes. After sanding, the floor can be stained a new colour or finished in its natural tone."]],
      rel: ["sanding", "repair"] },
    es: { slug: "es/guias/restaurar-o-reemplazar-piso-de-madera", nav: "¿Restaurar o reemplazar?",
      title: "¿Restaurar o reemplazar un piso de madera? | FBG Wood Flooring Corp.",
      desc: "Cómo saber si tu piso de madera se puede lijar y restaurar o necesita reparación o reemplazo. Guía práctica de FBG Wood Flooring Corp., Bronx NY.",
      h1: "¿Restaurar o reemplazar tu piso de madera?",
      lead: "Muchos pisos gastados se pueden restaurar sin reemplazarlos. Así puedes pensarlo.",
      sec: [
        { h: "Cuándo suele convenir restaurar", ul: ["Rayones superficiales y acabado opaco o gastado.", "Color desteñido o desigual.", "Quieres cambiar el color del teñido.", "Las tablas son sólidas y están en buen estado general."] },
        { h: "Cuándo puede hacer falta reparar o reemplazar", ul: ["Tablas dañadas por agua o humedad.", "Tablas sueltas, levantadas o muy deformadas.", "Daños profundos que el lijado no quita.", "Un piso cuya capa de madera ya se lijó hasta quedar delgada."] },
        { h: "Muchas veces es ambas cosas", p: ["Muchos proyectos combinan la reparación de unas pocas tablas con un lijado completo y un acabado nuevo, para que todo el piso se vea uniforme."] },
        { h: "Pide una opinión profesional", p: ["La mejor forma de saberlo es inspeccionar el piso. Lo evaluamos en tu presupuesto gratis y te decimos qué es realista."] }
      ],
      faq: [["¿Se pueden quitar los rayones con lijado?", "Los superficiales normalmente sí. Las marcas profundas pueden requerir también una reparación."], ["¿Puedo cambiar el color de mi piso?", "Sí. Después del lijado, el piso puede teñirse de un color nuevo o terminarse en su tono natural."]],
      rel: ["sanding", "repair"] } },
  { id: "sanding-expect",
    en: { slug: "guides/what-to-expect-floor-sanding", nav: "What to expect from floor sanding",
      title: "What to Expect From Floor Sanding and Refinishing | FBG Wood Flooring",
      desc: "How to prepare for hardwood floor sanding and refinishing, and what to expect during the process. A practical guide from FBG Wood Flooring Corp., Bronx NY.",
      h1: "What to expect from floor sanding and refinishing",
      lead: "A quick guide so there are no surprises on the day.",
      sec: [
        { h: "Before the work", ul: ["Move furniture, rugs and breakable items out of the room, or ask us how to handle large pieces.", "Decide whether you want to keep the natural tone or change the colour. Ask to see stain options.", "Tell us about any building rules for work hours, noise or access."] },
        { h: "During the work", ul: ["Sanding is noisy. Machines are used, and we work to keep dust under control, but some dust in the area is normal.", "Ventilation matters while finishes are applied. We explain how to ventilate your space.", "Finish coats need time to dry between applications."] },
        { h: "After the work", ul: ["Follow the drying and curing instructions for the finish used. Your contractor should tell you when you can walk on the floor and when furniture and rugs can go back.", "Use felt pads under furniture and avoid dragging heavy items.", "Clean with products suited to your floor's finish."] },
        { h: "Plan your project", p: ["Timing depends on the size of the floor, the repairs needed and the finish. We give you a schedule with your free estimate."] }
      ],
      faq: [["Do I need to leave my home during refinishing?", "It depends on the finish and your preferences. Ask us during your estimate and we will explain the options."], ["How long until I can put furniture back?", "It depends on the finish used. We tell you exactly when, based on the product we apply."]],
      rel: ["sanding", "hardwood-install"] },
    es: { slug: "es/guias/que-esperar-del-lijado-de-pisos", nav: "Qué esperar del lijado",
      title: "Qué esperar del lijado y la restauración de pisos | FBG Wood Flooring",
      desc: "Cómo prepararte para el lijado y la restauración de pisos de madera, y qué esperar durante el proceso. Guía práctica de FBG Wood Flooring Corp., Bronx NY.",
      h1: "Qué esperar del lijado y la restauración de pisos",
      lead: "Una guía rápida para que no haya sorpresas el día del trabajo.",
      sec: [
        { h: "Antes del trabajo", ul: ["Saca los muebles, alfombras y objetos frágiles del cuarto, o pregúntanos cómo manejar las piezas grandes.", "Decide si quieres conservar el tono natural o cambiar el color. Pide ver opciones de teñido.", "Cuéntanos las normas de tu edificio sobre horarios, ruido y acceso."] },
        { h: "Durante el trabajo", ul: ["El lijado hace ruido. Se usan máquinas y trabajamos para controlar el polvo, pero es normal que quede algo de polvo en la zona.", "La ventilación importa mientras se aplican los acabados. Te explicamos cómo ventilar tu espacio.", "Las capas de acabado necesitan tiempo para secar entre aplicaciones."] },
        { h: "Después del trabajo", ul: ["Sigue las instrucciones de secado y curado del acabado usado. Tu contratista debe decirte cuándo puedes caminar sobre el piso y cuándo volver a poner muebles y alfombras.", "Usa fieltros bajo los muebles y evita arrastrar objetos pesados.", "Limpia con productos adecuados para el acabado de tu piso."] },
        { h: "Planifica tu proyecto", p: ["Los tiempos dependen del tamaño del piso, de las reparaciones necesarias y del acabado. Te damos un calendario con tu presupuesto gratis."] }
      ],
      faq: [["¿Tengo que salir de mi casa durante la restauración?", "Depende del acabado y de tus preferencias. Pregúntanos en tu presupuesto y te explicamos las opciones."], ["¿Cuánto falta para volver a poner los muebles?", "Depende del acabado usado. Te decimos exactamente cuándo, según el producto que apliquemos."]],
      rel: ["sanding", "hardwood-install"] } }
];
export { PH };
