/* ============================================================================
   CONTENIDO de las páginas por servicio y zona (EN + ES).
   Edita los textos aquí y ejecuta:  node tools/build-pages.mjs
   Las páginas se generan en /services, /areas, /es/servicios y /es/zonas.
   ============================================================================ */

const PH = "+1 917-861-1492";

export const services = [
  {
    id: "hardwood-install",
    en: {
      slug: "services/hardwood-floor-installation", nav: "Hardwood Installation",
      title: "Hardwood Floor Installation in the Bronx, NY | FBG Wood Flooring",
      desc: "Solid hardwood, engineered hardwood and parquet installation for homes and businesses in the Bronx, Queens, Manhattan and nearby NY/NJ. Free estimates from FBG Wood Flooring Corp.",
      eb: "Hardwood installation", h1: "Hardwood floor installation in the Bronx and New York City",
      lead: "FBG Wood Flooring Corp. installs solid hardwood, engineered hardwood and parquet for homes and commercial spaces in the Bronx, Queens, Manhattan and nearby New York and New Jersey communities. Free estimates.",
      h2: "Floors built to last, installed with care",
      intro: "Whether you are renovating a family home, finishing a new space or replacing worn boards, we help you choose the right wood and install it properly. We look at the room, the subfloor and how the space is used before recommending a material.",
      incTitle: "What we install",
      inc: ["Solid hardwood", "Engineered hardwood", "Parquet and patterned floors", "Oak, cedar, cherry, pine and ash", "Staining and finishing after installation", "Free on-site estimate"],
      stepsTitle: "How an installation works",
      steps: [
        ["Free estimate", "We talk through your goals, budget and timeline and take the measurements we need."],
        ["Choose your floor", "We help you compare solid and engineered hardwood, wood species and finishes."],
        ["Prepare the subfloor", "We check that the surface is flat, dry and ready before any board goes down."],
        ["Install", "Boards are laid, fitted and secured with attention to layout and detail."],
        ["Sand and finish", "When the floor is finished on site, we sand it, stain it if you want a colour, and apply the finish."],
        ["Final walkthrough", "We review the work with you and explain how to care for your new floor."]
      ],
      tipsTitle: "Good to know",
      tips: [
        ["Solid or engineered?", "Solid hardwood can be sanded and refinished several times. Engineered hardwood has real-wood layers that are more stable, which can suit some subfloors and conditions. We will recommend what fits your space."],
        ["Apartments and buildings", "Co-ops, condos and commercial buildings often have rules about work hours, noise and paperwork. Tell us about your building's requirements when you ask for your estimate so we can plan around them."],
        ["The subfloor matters", "A flat, dry subfloor is the base of a good installation. We check it during the estimate and tell you if anything needs attention first."]
      ],
      photos: [["04", "Herringbone hardwood floor installed by FBG Wood Flooring Corp."], ["16", "Hardwood parquet floor"], ["24", "Patterned hardwood floor with decorative border"]],
      faqTitle: "Hardwood installation: common questions",
      faq: [
        ["Should I choose solid or engineered hardwood?", "Both are real wood. Solid hardwood is a single piece of wood that can be sanded and refinished several times; engineered hardwood has a real-wood top layer over stable layers underneath. The right choice depends on your subfloor, the room and your budget, and we will go over it during your free estimate."],
        ["Can you install hardwood or a commercial space?", "Yes. We work in homes and commercial spaces in the Bronx, Queens, Manhattan and nearby communities. Let us know your building's rules for work hours and access when you contact us."],
        ["Do you stain and finish the floor after installing it?", "Yes. We offer wood staining, sanding and finishing, so the floor can be finished on site in the colour and look you choose."],
        ["How do I get an estimate?", `Call or text ${PH}, message us on WhatsApp or use the contact options on this page. Estimates are free.`]
      ]
    },
    es: {
      slug: "es/servicios/instalacion-de-pisos-de-madera", nav: "Instalación de madera",
      title: "Instalación de pisos de madera en el Bronx, NY | FBG Wood Flooring",
      desc: "Instalación de pisos de madera sólida, madera ingeniería y parquet para hogares y negocios en el Bronx, Queens, Manhattan y comunidades cercanas de NY/NJ. Presupuestos gratis con FBG Wood Flooring Corp.",
      eb: "Instalación de madera", h1: "Instalación de pisos de madera en el Bronx y Nueva York",
      lead: "FBG Wood Flooring Corp. instala madera sólida, madera de ingeniería y parquet en hogares y locales comerciales del Bronx, Queens, Manhattan y comunidades cercanas de Nueva York y Nueva Jersey. Presupuestos gratis.",
      h2: "Pisos hechos para durar, instalados con esmero",
      intro: "Ya sea que estés renovando una casa, terminando un espacio nuevo o reemplazando tablas desgastadas en un apartamento, te ayudamos a elegir la madera adecuada y a instalarla bien. Revisamos el cuarto, la base y el uso del espacio antes de recomendar un material.",
      incTitle: "Lo que instalamos",
      inc: ["Madera sólida", "Madera de ingeniería", "Parquet y pisos con diseños", "Roble, cedro, cerezo, pino y fresno", "Teñido y acabado después de instalar", "Presupuesto gratis en sitio"],
      stepsTitle: "Cómo funciona una instalación",
      steps: [
        ["Presupuesto gratis", "Hablamos de tus objetivos, presupuesto y tiempos, y tomamos las medidas necesarias."],
        ["Elige tu piso", "Te ayudamos a comparar madera sólida y de ingeniería, especies de madera y acabados."],
        ["Preparar la base", "Comprobamos que la superficie esté plana, seca y lista antes de colocar cualquier tabla."],
        ["Instalar", "Las tablas se colocan, se ajustan y se fijan cuidando el diseño y los detalles."],
        ["Lijar y acabar", "Cuando el piso se termina en obra, lo lijamos, lo teñimos si quieres un color y aplicamos el acabado."],
        ["Revisión final", "Revisamos el trabajo contigo y te explicamos cómo cuidar tu piso nuevo."]
      ],
      tipsTitle: "Conviene saber",
      tips: [
        ["¿Sólida o de ingeniería?", "La madera sólida se puede lijar y restaurar varias veces. La de ingeniería tiene capas de madera real más estables, lo que puede convenir según la base y las condiciones. Te recomendamos lo que mejor se adapte a tu espacio."],
        ["Apartamentos y edificios", "Los edificios en cooperativa, condominio o comerciales suelen tener normas de horario, ruido y documentos. Cuéntanos los requisitos de tu edificio al pedir tu presupuesto para planificar el trabajo."],
        ["La base importa", "Una base plana y seca es el cimiento de una buena instalación. La revisamos durante el presupuesto y te avisamos si algo necesita atención antes."]
      ],
      photos: [["04", "Piso de madera en espiga instalado por FBG Wood Flooring Corp."], ["16", "Piso de parquet de madera"], ["24", "Piso de madera con diseño y borde decorativo"]],
      faqTitle: "Instalación de madera: preguntas frecuentes",
      faq: [
        ["¿Elijo madera sólida o de ingeniería?", "Las dos son madera real. La sólida es una sola pieza de madera que se puede lijar y restaurar varias veces; la de ingeniería tiene una capa superior de madera real sobre capas estables. La mejor opción depende de la base, del cuarto y de tu presupuesto, y lo vemos juntos en tu presupuesto gratis."],
        ["¿Instalan madera en apartamentos o locales comerciales?", "Sí. Trabajamos en hogares y locales comerciales del Bronx, Queens, Manhattan y comunidades cercanas. Avísanos las normas de tu edificio sobre horarios y acceso cuando nos contactes."],
        ["¿Tiñen y dan acabado al piso después de instalarlo?", "Sí. Ofrecemos teñido, lijado y acabado, así que el piso puede terminarse en obra con el color y el aspecto que elijas."],
        ["¿Cómo pido un presupuesto?", `Llama o escribe al ${PH}, escríbenos por WhatsApp o usa las opciones de contacto de esta página. El presupuesto es gratis.`]
      ]
    }
  },
  {
    id: "sanding",
    en: {
      slug: "services/floor-sanding-refinishing", nav: "Sanding & Refinishing",
      title: "Floor Sanding & Refinishing in the Bronx, NY | FBG Wood Flooring",
      desc: "Hardwood floor sanding, staining, buffing and refinishing for homes and businesses in the Bronx, Queens, Manhattan and nearby NY/NJ. Free estimates from FBG Wood Flooring Corp.",
      eb: "Sanding, buffing and refinishing", h1: "Floor sanding and refinishing in the Bronx and New York City",
      lead: "Bring tired, scratched or discoloured hardwood back to life. FBG Wood Flooring Corp. sands, stains, buffs and refinishes wood floors for homes and commercial spaces in the Bronx, Queens, Manhattan and nearby communities.",
      h2: "Restore your floor — no replacement necessary",
      intro: "Professional sanding removes the worn surface and old finish to reveal fresh wood, and a new finish protects it for the years ahead. It is often a faster and more affordable way to renew a floor than replacing it.",
      incTitle: "What we offer",
      inc: ["Floor sanding", "Staining and colour changes", "Buffing", "Refinishing and finish coats", "Repairs before refinishing", "Free on-site estimate"],
      stepsTitle: "How refinishing works",
      steps: [
        ["Assessment", "We inspect the floor to see whether it can be sanded and what repairs it needs."],
        ["Repair and prepare", "Loose or damaged boards are addressed and the room is prepared for the work."],
        ["Sand", "We sand the floor to remove the old finish, scratches and wear."],
        ["Stain (optional)", "Keep the natural tone of the wood or choose a new colour."],
        ["Finish", "Protective finish coats are applied, with drying time between coats."],
        ["Aftercare", "We explain when you can walk on the floor, when furniture can go back and how to care for it."]
      ],
      tipsTitle: "Good to know",
      tips: [
        ["Refinish or replace?", "If the boards are in good condition and the damage is on the surface — scratches, a dull finish, discolouration — refinishing is usually the right path. Deeply damaged or loose boards may need repair first."],
        ["Buffing or full sanding?", "Buffing refreshes the finish when a floor is worn but not scratched deep into the wood. A full sanding removes the finish and surface wear entirely. We recommend one or the other after seeing your floor."],
        ["Plan around drying time", "Finishes need time to dry and cure. We explain the schedule for your project so you know when you can use the room again."]
      ],
      photos: [["03", "Floor sanding machine at work on a hardwood floor"], ["22", "Sanding a patterned hardwood floor before finishing"], ["19", "Refinished hardwood floor with a glossy finish"]],
      faqTitle: "Sanding and refinishing: common questions",
      faq: [
        ["Can scratches be removed?", "Surface scratches and a worn finish can usually be sanded out. Deep gouges or damaged boards may need repair as well; we assess this during your free estimate."],
        ["Can I change the colour of my floor?", "Yes. After sanding, the floor can be stained a new colour or finished in its natural tone."],
        ["How long does refinishing take?", "It depends on the size of the floor, the work needed and the finish used. We give you a timeline with your estimate."],
        ["Do you refinish floors in apartments and commercial spaces?", "Yes. We work in homes and commercial spaces in the Bronx, Queens, Manhattan and nearby communities. Tell us about your building's rules when you contact us."]
      ]
    },
    es: {
      slug: "es/servicios/lijado-y-acabado-de-pisos", nav: "Lijado y restauración",
      title: "Lijado y restauración de pisos en el Bronx, NY | FBG Wood Flooring",
      desc: "Lijado, teñido, pulido y restauración de pisos de madera para hogares y negocios en el Bronx, Queens, Manhattan y comunidades cercanas de NY/NJ. Presupuestos gratis con FBG Wood Flooring Corp.",
      eb: "Lijado, pulido y restauración", h1: "Lijado y restauración de pisos en el Bronx y Nueva York",
      lead: "Devuelve la vida a una madera cansada, rayada o descolorida. FBG Wood Flooring Corp. lija, tiñe, pule y restaura pisos de madera en hogares y locales comerciales del Bronx, Queens, Manhattan y comunidades cercanas.",
      h2: "Restaura tu piso, sin necesidad de reemplazarlo",
      intro: "El lijado profesional elimina la superficie gastada y el acabado viejo para dejar la madera al descubierto, y un acabado nuevo la protege por años. Con frecuencia es una forma más rápida y económica de renovar un piso que cambiarlo.",
      incTitle: "Lo que ofrecemos",
      inc: ["Lijado de pisos", "Teñido y cambios de color", "Pulido", "Acabado y capas de protección", "Reparaciones antes del acabado", "Presupuesto gratis en sitio"],
      stepsTitle: "Cómo funciona la restauración",
      steps: [
        ["Evaluación", "Inspeccionamos el piso para ver si se puede lijar y qué reparaciones necesita."],
        ["Reparar y preparar", "Atendemos las tablas sueltas o dañadas y preparamos el espacio para el trabajo."],
        ["Lijar", "Lijamos el piso para quitar el acabado viejo, los rayones y el desgaste."],
        ["Teñir (opcional)", "Conserva el tono natural de la madera o elige un color nuevo."],
        ["Acabado", "Aplicamos capas de acabado protector, con tiempo de secado entre capas."],
        ["Cuidados", "Te explicamos cuándo puedes caminar sobre el piso, cuándo volver a colocar los muebles y cómo cuidarlo."]
      ],
      tipsTitle: "Conviene saber",
      tips: [
        ["¿Restaurar o reemplazar?", "Si las tablas están en buen estado y el daño es superficial —rayones, acabado opaco, manchas de color— lo habitual es restaurar. Las tablas muy dañadas o sueltas pueden necesitar reparación antes."],
        ["¿Pulido o lijado completo?", "El pulido renueva el acabado cuando el piso está gastado pero sin rayones profundos en la madera. El lijado completo elimina por completo el acabado y el desgaste de la superficie. Recomendamos uno u otro después de ver tu piso."],
        ["Planifica el secado", "Los acabados necesitan tiempo para secar y curar. Te explicamos el calendario de tu proyecto para que sepas cuándo puedes volver a usar el espacio."]
      ],
      photos: [["03", "Lijadora de pisos trabajando sobre madera"], ["22", "Lijado de un piso de madera con diseño antes del acabado"], ["19", "Piso de madera restaurado con acabado brillante"]],
      faqTitle: "Lijado y restauración: preguntas frecuentes",
      faq: [
        ["¿Se pueden quitar los rayones?", "Los rayones superficiales y el acabado gastado normalmente se eliminan con el lijado. Las marcas profundas o las tablas dañadas pueden requerir además una reparación; lo evaluamos en tu presupuesto gratis."],
        ["¿Puedo cambiar el color de mi piso?", "Sí. Después del lijado, el piso puede teñirse de un color nuevo o terminarse en su tono natural."],
        ["¿Cuánto tarda la restauración?", "Depende del tamaño del piso, del trabajo necesario y del acabado. Te damos un calendario junto con tu presupuesto."],
        ["¿Restauran pisos en apartamentos y locales comerciales?", "Sí. Trabajamos en hogares y locales comerciales del Bronx, Queens, Manhattan y comunidades cercanas. Cuéntanos las normas de tu edificio cuando nos contactes."]
      ]
    }
  },
  {
    id: "vinyl",
    en: {
      slug: "services/vinyl-flooring-installation", nav: "Vinyl Flooring Installation",
      title: "Vinyl Flooring Installation in the Bronx, NY | FBG Wood Flooring",
      desc: "Vinyl plank and vinyl tile installation for homes and businesses in the Bronx, Queens, Manhattan and nearby NY/NJ. Free estimates from FBG Wood Flooring Corp.",
      eb: "Vinyl flooring", h1: "Vinyl flooring installation in the Bronx and New York City",
      lead: "Durable, easy-care vinyl plank and tile for homes and businesses in the Bronx, Queens, Manhattan and nearby communities, installed by FBG Wood Flooring Corp. Free estimates.",
      h2: "A practical floor for busy spaces",
      intro: "Vinyl flooring comes in a wide choice of looks, including wood-style planks, and it is a popular option for kitchens, basements, offices and rental properties. We help you choose a product that suits the space and install it cleanly.",
      incTitle: "What we install",
      inc: ["Vinyl plank", "Vinyl tile", "Wood-look and other styles", "Subfloor preparation", "Clean edges and transitions", "Free on-site estimate"],
      stepsTitle: "How a vinyl installation works",
      steps: [
        ["Free estimate", "We talk through the space, your budget and your timeline and take measurements."],
        ["Choose your style", "We help you compare plank and tile options, looks and thicknesses."],
        ["Prepare the subfloor", "Vinyl shows imperfections underneath, so the surface needs to be clean, flat and dry."],
        ["Install", "The floor is laid and fitted carefully around corners, doors and edges."],
        ["Finish the details", "Transitions and edges are completed so the floor looks clean."],
        ["Final walkthrough", "We review the result with you and explain how to care for your floor."]
      ],
      tipsTitle: "Good to know",
      tips: [
        ["Where vinyl works well", "High-traffic and moisture-prone areas such as kitchens, entryways, basements and commercial spaces often suit vinyl. We will tell you if a different floor would serve your space better."],
        ["Subfloor preparation", "Because vinyl is a thin floor, bumps and gaps underneath can show through. Preparing the surface properly is a key part of the job."],
        ["Vinyl or hardwood?", "Vinyl is easy to care for and comes in many styles; hardwood can be refinished over time and has a natural look. We install both and can help you compare."]
      ],
      photos: [],
      faqTitle: "Vinyl flooring: common questions",
      faq: [
        ["Is vinyl flooring waterproof?", "Many vinyl products are water-resistant, but the level of protection varies by product and by how the floor is installed. We will go over the options during your estimate."],
        ["Can vinyl be installed over my existing floor?", "Sometimes. It depends on the condition and flatness of what is underneath. We check this during your free estimate."],
        ["Do you install vinyl in commercial spaces?", "Yes. We install vinyl in homes and commercial spaces in the Bronx, Queens, Manhattan and nearby communities."],
        ["How do I get an estimate?", `Call or text ${PH}, message us on WhatsApp or use the contact options on this page. Estimates are free.`]
      ]
    },
    es: {
      slug: "es/servicios/instalacion-de-vinilo", nav: "Instalación de vinilo",
      title: "Instalación de pisos de vinilo en el Bronx, NY | FBG Wood Flooring",
      desc: "Instalación de pisos de vinilo en planchas y losetas para hogares y negocios en el Bronx, Queens, Manhattan y comunidades cercanas de NY/NJ. Presupuestos gratis con FBG Wood Flooring Corp.",
      eb: "Pisos de vinilo", h1: "Instalación de pisos de vinilo en el Bronx y Nueva York",
      lead: "Vinilo en planchas y losetas, resistente y fácil de cuidar, para hogares y negocios del Bronx, Queens, Manhattan y comunidades cercanas, instalado por FBG Wood Flooring Corp. Presupuestos gratis.",
      h2: "Un piso práctico para espacios de mucho uso",
      intro: "El vinilo ofrece una gran variedad de aspectos, incluidas planchas que imitan la madera, y es una opción popular para cocinas, sótanos, oficinas y propiedades de alquiler. Te ayudamos a elegir un producto adecuado para el espacio y lo instalamos con limpieza.",
      incTitle: "Lo que instalamos",
      inc: ["Vinilo en planchas", "Vinilo en losetas", "Aspecto madera y otros estilos", "Preparación de la base", "Bordes y transiciones limpios", "Presupuesto gratis en sitio"],
      stepsTitle: "Cómo funciona una instalación de vinilo",
      steps: [
        ["Presupuesto gratis", "Hablamos del espacio, tu presupuesto y tus tiempos, y tomamos medidas."],
        ["Elige tu estilo", "Te ayudamos a comparar opciones de planchas y losetas, aspectos y grosores."],
        ["Preparar la base", "El vinilo deja ver las imperfecciones de abajo, por eso la superficie debe estar limpia, plana y seca."],
        ["Instalar", "El piso se coloca y se ajusta con cuidado en esquinas, puertas y bordes."],
        ["Rematar los detalles", "Se terminan las transiciones y los bordes para que el piso se vea limpio."],
        ["Revisión final", "Revisamos el resultado contigo y te explicamos cómo cuidar tu piso."]
      ],
      tipsTitle: "Conviene saber",
      tips: [
        ["Dónde funciona bien el vinilo", "Las zonas de mucho tránsito o con humedad, como cocinas, entradas, sótanos y locales comerciales, suelen ir bien con vinilo. Si otro piso sirve mejor a tu espacio, te lo decimos."],
        ["Preparación de la base", "Como el vinilo es un piso delgado, los bultos y huecos de abajo pueden notarse. Preparar bien la superficie es una parte clave del trabajo."],
        ["¿Vinilo o madera?", "El vinilo es fácil de cuidar y viene en muchos estilos; la madera se puede restaurar con el tiempo y tiene un aspecto natural. Instalamos ambos y te ayudamos a comparar."]
      ],
      photos: [],
      faqTitle: "Pisos de vinilo: preguntas frecuentes",
      faq: [
        ["¿El piso de vinilo es impermeable?", "Muchos productos de vinilo resisten el agua, pero el nivel de protección varía según el producto y la forma de instalarlo. Repasamos las opciones durante tu presupuesto."],
        ["¿Se puede instalar vinilo sobre mi piso actual?", "A veces. Depende del estado y de la planitud de lo que hay debajo. Lo comprobamos durante tu presupuesto gratis."],
        ["¿Instalan vinilo en locales comerciales?", "Sí. Instalamos vinilo en hogares y locales comerciales del Bronx, Queens, Manhattan y comunidades cercanas."],
        ["¿Cómo pido un presupuesto?", `Llama o escribe al ${PH}, escríbenos por WhatsApp o usa las opciones de contacto de esta página. El presupuesto es gratis.`]
      ]
    }
  },
  {
    id: "repair",
    en: {
      slug: "services/wood-floor-repair", nav: "Wood Floor Repair",
      title: "Wood Floor Repair in the Bronx, NY | FBG Wood Flooring Corp.",
      desc: "Hardwood floor repair for damaged, loose or worn boards in the Bronx, Queens, Manhattan and nearby NY/NJ. Repairs blended with sanding and finishing. Free estimates.",
      eb: "Floor repair", h1: "Wood floor repair in the Bronx and New York City",
      lead: "Damaged, loose or worn boards? FBG Wood Flooring Corp. repairs hardwood floors for homes and commercial spaces in the Bronx, Queens, Manhattan and nearby communities, and finishes the area so the repair blends in.",
      h2: "Repair first, replace only what you need",
      intro: "Many floor problems can be solved without replacing the whole floor. We inspect the damage, look for what is causing it, and repair the affected boards or areas.",
      incTitle: "What we repair",
      inc: ["Damaged or worn boards", "Loose or lifted boards", "Patching damaged areas", "Blending repairs with sanding and finishing", "Repairs before refinishing", "Free on-site estimate"],
      stepsTitle: "How a repair works",
      steps: [
        ["Inspection", "We look at the floor and the affected areas and talk with you about what you are seeing."],
        ["Find the cause", "Moisture, movement or wear: we look for the reason behind the damage so the repair lasts."],
        ["Repair", "Boards are fixed, replaced or patched as needed."],
        ["Sand and finish", "Repaired areas are sanded and finished to blend with the surrounding floor."],
        ["Final walkthrough", "We review the repair with you and explain how to care for the floor."]
      ],
      tipsTitle: "Good to know",
      tips: [
        ["Water damage", "If a floor has been exposed to water, tell us what happened and when. The source of the moisture should be fixed before boards are repaired or replaced."],
        ["Matching your existing boards", "We work to match the species and look of your existing floor. An exact match depends on what is available and on how the original floor has aged."],
        ["Repair, refinish or both?", "Surface wear can often be refinished; damaged or loose boards need repair first. Many projects combine both."]
      ],
      photos: [["29", "Hardwood floor being prepared for restoration"], ["30", "Wood floor with border during restoration"], ["15", "Restored hardwood floor with a decorative inlay"]],
      faqTitle: "Wood floor repair: common questions",
      faq: [
        ["Can you replace just a few damaged boards?", "In many cases, yes. We inspect the floor and tell you whether spot repairs are enough or whether a larger repair makes more sense."],
        ["Will the repair match the rest of the floor?", "We aim for a close match and finish the area so it blends in. Results depend on the wood and on how the floor has aged."],
        ["What if the damage came from water?", "Tell us what happened. The moisture source should be fixed first; then we can assess which boards need repair or replacement."],
        ["How do I get an estimate?", `Call or text ${PH}, message us on WhatsApp or use the contact options on this page. Estimates are free.`]
      ]
    },
    es: {
      slug: "es/servicios/reparacion-de-pisos-de-madera", nav: "Reparación de pisos",
      title: "Reparación de pisos de madera en el Bronx, NY | FBG Wood Flooring",
      desc: "Reparación de pisos de madera dañados, sueltos o desgastados en el Bronx, Queens, Manhattan y comunidades cercanas de NY/NJ. Reparaciones integradas con lijado y acabado. Presupuestos gratis.",
      eb: "Reparación de pisos", h1: "Reparación de pisos de madera en el Bronx y Nueva York",
      lead: "¿Tablas dañadas, sueltas o gastadas? FBG Wood Flooring Corp. repara pisos de madera en hogares y locales comerciales del Bronx, Queens, Manhattan y comunidades cercanas, y termina la zona para que la reparación se integre.",
      h2: "Primero reparar, reemplazar solo lo necesario",
      intro: "Muchos problemas del piso se resuelven sin cambiarlo entero. Inspeccionamos el daño, buscamos qué lo causa y reparamos las tablas o zonas afectadas.",
      incTitle: "Lo que reparamos",
      inc: ["Tablas dañadas o desgastadas", "Tablas sueltas o levantadas", "Parches en zonas dañadas", "Integrar reparaciones con lijado y acabado", "Reparaciones antes de restaurar", "Presupuesto gratis en sitio"],
      stepsTitle: "Cómo funciona una reparación",
      steps: [
        ["Inspección", "Revisamos el piso y las zonas afectadas y hablamos contigo de lo que ves."],
        ["Encontrar la causa", "Humedad, movimiento o desgaste: buscamos el motivo del daño para que la reparación dure."],
        ["Reparar", "Las tablas se arreglan, se reemplazan o se parchean según haga falta."],
        ["Lijar y acabar", "Las zonas reparadas se lijan y se terminan para integrarse con el resto del piso."],
        ["Revisión final", "Revisamos la reparación contigo y te explicamos cómo cuidar el piso."]
      ],
      tipsTitle: "Conviene saber",
      tips: [
        ["Daños por agua", "Si el piso estuvo expuesto al agua, cuéntanos qué pasó y cuándo. La fuente de humedad debe arreglarse antes de reparar o reemplazar tablas."],
        ["Igualar tus tablas actuales", "Trabajamos para igualar la especie y el aspecto de tu piso actual. Una coincidencia exacta depende de lo que haya disponible y de cómo ha envejecido el piso original."],
        ["¿Reparar, restaurar o ambos?", "El desgaste superficial suele resolverse restaurando; las tablas dañadas o sueltas necesitan reparación primero. Muchos proyectos combinan ambos."]
      ],
      photos: [["29", "Piso de madera en preparación para restauración"], ["30", "Piso de madera con borde durante la restauración"], ["15", "Piso de madera restaurado con una incrustación decorativa"]],
      faqTitle: "Reparación de pisos: preguntas frecuentes",
      faq: [
        ["¿Pueden reemplazar solo unas pocas tablas dañadas?", "En muchos casos, sí. Inspeccionamos el piso y te decimos si bastan reparaciones puntuales o si conviene una reparación mayor."],
        ["¿La reparación quedará igual al resto del piso?", "Buscamos una coincidencia cercana y terminamos la zona para que se integre. El resultado depende de la madera y de cómo ha envejecido el piso."],
        ["¿Y si el daño vino por agua?", "Cuéntanos qué pasó. Primero debe arreglarse la fuente de humedad; después evaluamos qué tablas necesitan reparación o reemplazo."],
        ["¿Cómo pido un presupuesto?", `Llama o escribe al ${PH}, escríbenos por WhatsApp o usa las opciones de contacto de esta página. El presupuesto es gratis.`]
      ]
    }
  }
];

/* ---------------------------- ZONAS ---------------------------- */
export const areas = [
  {
    id: "bronx", name: "Bronx", photos: [["06", "Hardwood parquet floor and staircase"], ["07", "Refinished hardwood floor"], ["08", "Herringbone hardwood floor beside a staircase"]],
    photosEs: [["06", "Piso de parquet y escalera"], ["07", "Piso de madera restaurado"], ["08", "Piso de madera en espiga junto a una escalera"]],
    en: {
      slug: "areas/bronx", title: "Hardwood Flooring in the Bronx, NY | FBG Wood Flooring Corp.",
      desc: "FBG Wood Flooring Corp. is based in the Bronx. Hardwood and vinyl floor installation, sanding, refinishing and repair for Bronx homes and businesses. Free estimates.",
      h1: "Hardwood floor installation, refinishing and repair in the Bronx, NY",
      lead: "FBG Wood Flooring Corp. is based in the Bronx. We install, sand, refinish and repair hardwood and vinyl floors for Bronx homes and businesses. Free estimates.",
      h2: "Floors for Bronx homes and buildings",
      p1: "From one-family houses and multi-family buildings to apartments and commercial spaces, we work on many kinds of properties across the borough.",
      p2: "Many older New York buildings have hardwood or parquet floors that can be sanded and refinished instead of replaced. If you are not sure what you have, we will take a look during your free estimate.",
      nearTitle: "Also serving", near: ["Queens", "Manhattan", "Pelham Manor", "Eastchester"],
      stepsTitle: "How to get started", steps: [["Contact us", "Call, text, message us on WhatsApp or use the live chat."], ["Free estimate", "We look at your floor and talk through the options, timeline and budget."], ["Plan and schedule", "We agree on the work and plan it around your home or building."]],
      faqTitle: "Flooring in the Bronx: common questions",
      faq: [["Where in the Bronx do you work?", "We serve the Bronx and nearby communities in New York and New Jersey. Contact us to confirm availability at your address."], ["What flooring services do you offer in the Bronx?", "Hardwood and vinyl floor installation, sanding and refinishing, buffing, wood staining and floor repair, for homes and commercial spaces."], ["How do I get a free estimate in the Bronx?", `Call or text ${PH}, message us on WhatsApp or use the live chat. Estimates are free.`]]
    },
    es: {
      slug: "es/zonas/bronx", title: "Pisos de madera en el Bronx, NY | FBG Wood Flooring Corp.",
      desc: "FBG Wood Flooring Corp. tiene su base en el Bronx. Instalación, lijado, restauración y reparación de pisos de madera y vinilo para hogares y negocios del Bronx. Presupuestos gratis.",
      h1: "Instalación, restauración y reparación de pisos de madera en el Bronx, NY",
      lead: "FBG Wood Flooring Corp. tiene su base en el Bronx. Instalamos, lijamos, restauramos y reparamos pisos de madera y vinilo para hogares y negocios del Bronx. Presupuestos gratis.",
      h2: "Pisos para casas y edificios del Bronx",
      p1: "Desde casas unifamiliares y edificios multifamiliares hasta apartamentos y locales comerciales, trabajamos en muchos tipos de propiedades en todo el condado.",
      p2: "Muchos edificios antiguos de Nueva York tienen pisos de madera o parquet que se pueden lijar y restaurar en lugar de reemplazar. Si no estás seguro de lo que tienes, lo revisamos durante tu presupuesto gratis.",
      nearTitle: "También servimos", near: ["Queens", "Manhattan", "Pelham Manor", "Eastchester"],
      stepsTitle: "Cómo empezar", steps: [["Contáctanos", "Llama, escribe, mándanos un mensaje por WhatsApp o usa el chat en vivo."], ["Presupuesto gratis", "Vemos tu piso y repasamos las opciones, los tiempos y el presupuesto."], ["Planificar y programar", "Acordamos el trabajo y lo planificamos según tu casa o tu edificio."]],
      faqTitle: "Pisos en el Bronx: preguntas frecuentes",
      faq: [["¿En qué parte del Bronx trabajan?", "Servimos el Bronx y comunidades cercanas de Nueva York y Nueva Jersey. Contáctanos para confirmar la disponibilidad en tu dirección."], ["¿Qué servicios de pisos ofrecen en el Bronx?", "Instalación de pisos de madera y vinilo, lijado y restauración, pulido, teñido de madera y reparación de pisos, para hogares y locales comerciales."], ["¿Cómo pido un presupuesto gratis en el Bronx?", `Llama o escribe al ${PH}, mándanos un mensaje por WhatsApp o usa el chat en vivo. El presupuesto es gratis.`]]
    }
  },
  {
    id: "queens", name: "Queens", photos: [["13", "Parquet floor with border"], ["14", "Herringbone hardwood floor"], ["27", "Patterned hardwood floor with decorative inlays"]],
    photosEs: [["13", "Piso de parquet con borde"], ["14", "Piso de madera en espiga"], ["27", "Piso de madera con diseño e incrustaciones decorativas"]],
    en: {
      slug: "areas/queens", title: "Hardwood Flooring in Queens, NY | FBG Wood Flooring Corp.",
      desc: "Hardwood and vinyl floor installation, sanding, refinishing and repair in Queens, NY by FBG Wood Flooring Corp. Homes and commercial spaces. Free estimates.",
      h1: "Hardwood floor installation, refinishing and repair in Queens, NY",
      lead: "FBG Wood Flooring Corp. serves Queens homes and businesses with hardwood and vinyl floor installation, sanding, refinishing and repair. Free estimates.",
      h2: "Flooring services across Queens",
      p1: "Whether you live in a house, a multi-family building or an apartment, or run a commercial space, we can help you install a new floor or bring an existing one back to life.",
      p2: "If your building has rules about work hours, access or paperwork, let us know when you contact us and we will plan the job around them.",
      nearTitle: "Also serving", near: ["Bronx", "Manhattan", "Pelham Manor", "Eastchester"],
      stepsTitle: "How to get started", steps: [["Contact us", "Call, text, message us on WhatsApp or use the live chat."], ["Free estimate", "We look at your floor and talk through the options, timeline and budget."], ["Plan and schedule", "We agree on the work and plan it around your home or building."]],
      faqTitle: "Flooring in Queens: common questions",
      faq: [["Do you work in Queens?", "Yes. Queens is one of the areas we serve. Contact us to confirm availability at your address."], ["What flooring services do you offer in Queens?", "Hardwood and vinyl floor installation, sanding and refinishing, buffing, wood staining and floor repair, for homes and commercial spaces."], ["How do I get a free estimate in Queens?", `Call or text ${PH}, message us on WhatsApp or use the live chat. Estimates are free.`]]
    },
    es: {
      slug: "es/zonas/queens", title: "Pisos de madera en Queens, NY | FBG Wood Flooring Corp.",
      desc: "Instalación, lijado, restauración y reparación de pisos de madera y vinilo en Queens, NY con FBG Wood Flooring Corp. Hogares y locales comerciales. Presupuestos gratis.",
      h1: "Instalación, restauración y reparación de pisos de madera en Queens, NY",
      lead: "FBG Wood Flooring Corp. atiende hogares y negocios de Queens con instalación, lijado, restauración y reparación de pisos de madera y vinilo. Presupuestos gratis.",
      h2: "Servicios de pisos en todo Queens",
      p1: "Vivas en una casa, en un edificio multifamiliar o en un apartamento, o tengas un local comercial, te ayudamos a instalar un piso nuevo o a devolverle la vida al que ya tienes.",
      p2: "Si tu edificio tiene normas de horario, acceso o documentos, cuéntanoslo al contactarnos y planificaremos el trabajo en función de ellas.",
      nearTitle: "También servimos", near: ["Bronx", "Manhattan", "Pelham Manor", "Eastchester"],
      stepsTitle: "Cómo empezar", steps: [["Contáctanos", "Llama, escribe, mándanos un mensaje por WhatsApp o usa el chat en vivo."], ["Presupuesto gratis", "Vemos tu piso y repasamos las opciones, los tiempos y el presupuesto."], ["Planificar y programar", "Acordamos el trabajo y lo planificamos según tu casa o tu edificio."]],
      faqTitle: "Pisos en Queens: preguntas frecuentes",
      faq: [["¿Trabajan en Queens?", "Sí. Queens es una de las zonas que atendemos. Contáctanos para confirmar la disponibilidad en tu dirección."], ["¿Qué servicios de pisos ofrecen en Queens?", "Instalación de pisos de madera y vinilo, lijado y restauración, pulido, teñido de madera y reparación de pisos, para hogares y locales comerciales."], ["¿Cómo pido un presupuesto gratis en Queens?", `Llama o escribe al ${PH}, mándanos un mensaje por WhatsApp o usa el chat en vivo. El presupuesto es gratis.`]]
    }
  },
  {
    id: "manhattan", name: "Manhattan", photos: [["23", "Large hardwood floor with decorative inlays"], ["25", "Patterned hardwood floor"], ["28", "Hardwood hallway floor with a contrasting border"]],
    photosEs: [["23", "Piso de madera amplio con incrustaciones decorativas"], ["25", "Piso de madera con diseño"], ["28", "Piso de madera en un pasillo con borde en contraste"]],
    en: {
      slug: "areas/manhattan", title: "Hardwood Flooring in Manhattan, NY | FBG Wood Flooring Corp.",
      desc: "Hardwood and vinyl floor installation, sanding, refinishing and repair in Manhattan, NY by FBG Wood Flooring Corp. Apartments and commercial spaces. Free estimates.",
      h1: "Hardwood floor installation, refinishing and repair in Manhattan, NY",
      lead: "FBG Wood Flooring Corp. serves Manhattan apartments, homes and commercial spaces with hardwood and vinyl floor installation, sanding, refinishing and repair. Free estimates.",
      h2: "Flooring for Manhattan apartments and commercial spaces",
      p1: "Many Manhattan buildings have hardwood or parquet floors that can be sanded and refinished instead of replaced. We also install new hardwood and vinyl floors for apartments, homes and businesses.",
      p2: "Apartment and commercial buildings often have specific rules for work hours, access and paperwork. Tell us about your building's requirements when you contact us and we will plan the job accordingly.",
      nearTitle: "Also serving", near: ["Bronx", "Queens", "Fort Lee", "Edgewater"],
      stepsTitle: "How to get started", steps: [["Contact us", "Call, text, message us on WhatsApp or use the live chat."], ["Free estimate", "We look at your floor and talk through the options, timeline and budget."], ["Plan and schedule", "We agree on the work and plan it around your apartment or building."]],
      faqTitle: "Flooring in Manhattan: common questions",
      faq: [["Do you work in Manhattan apartments?", "Yes. Manhattan is one of the areas we serve. Contact us to confirm availability at your address and tell us about your building's rules."], ["What flooring services do you offer in Manhattan?", "Hardwood and vinyl floor installation, sanding and refinishing, buffing, wood staining and floor repair, for homes and commercial spaces."], ["How do I get a free estimate in Manhattan?", `Call or text ${PH}, message us on WhatsApp or use the live chat. Estimates are free.`]]
    },
    es: {
      slug: "es/zonas/manhattan", title: "Pisos de madera en Manhattan, NY | FBG Wood Flooring Corp.",
      desc: "Instalación, lijado, restauración y reparación de pisos de madera y vinilo en Manhattan, NY con FBG Wood Flooring Corp. Apartamentos y locales comerciales. Presupuestos gratis.",
      h1: "Instalación, restauración y reparación de pisos de madera en Manhattan, NY",
      lead: "FBG Wood Flooring Corp. atiende apartamentos, casas y locales comerciales de Manhattan con instalación, lijado, restauración y reparación de pisos de madera y vinilo. Presupuestos gratis.",
      h2: "Pisos para apartamentos y locales comerciales de Manhattan",
      p1: "Muchos edificios de Manhattan tienen pisos de madera o parquet que se pueden lijar y restaurar en lugar de reemplazar. También instalamos pisos nuevos de madera y vinilo en apartamentos, casas y negocios.",
      p2: "Los edificios de apartamentos y comerciales suelen tener normas específicas de horario, acceso y documentos. Cuéntanos los requisitos de tu edificio al contactarnos y planificaremos el trabajo en consecuencia.",
      nearTitle: "También servimos", near: ["Bronx", "Queens", "Fort Lee", "Edgewater"],
      stepsTitle: "Cómo empezar", steps: [["Contáctanos", "Llama, escribe, mándanos un mensaje por WhatsApp o usa el chat en vivo."], ["Presupuesto gratis", "Vemos tu piso y repasamos las opciones, los tiempos y el presupuesto."], ["Planificar y programar", "Acordamos el trabajo y lo planificamos según tu apartamento o tu edificio."]],
      faqTitle: "Pisos en Manhattan: preguntas frecuentes",
      faq: [["¿Trabajan en apartamentos de Manhattan?", "Sí. Manhattan es una de las zonas que atendemos. Contáctanos para confirmar la disponibilidad en tu dirección y cuéntanos las normas de tu edificio."], ["¿Qué servicios de pisos ofrecen en Manhattan?", "Instalación de pisos de madera y vinilo, lijado y restauración, pulido, teñido de madera y reparación de pisos, para hogares y locales comerciales."], ["¿Cómo pido un presupuesto gratis en Manhattan?", `Llama o escribe al ${PH}, mándanos un mensaje por WhatsApp o usa el chat en vivo. El presupuesto es gratis.`]]
    }
  }
];
