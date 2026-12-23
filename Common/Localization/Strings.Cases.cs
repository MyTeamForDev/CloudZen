namespace CloudZen.Common.Localization;

// Copy for: project descriptions shown on the home case cards and the /whoiam page. English text is the key.
internal static partial class Strings
{
    private static readonly (string Key, string En, string Es)[] Cases =
    [
        // Shared labels and values
        ("Completed", "Completed", "Completado"),
        ("In Progress", "In Progress", "En curso"),
        ("Planning", "Planning", "En planificación"),
        ("Side Project", "Side Project", "Proyecto propio"),
        ("Customer: MDCPS", "Customer: MDCPS", "Cliente: MDCPS"),
        ("AI Automation", "AI Automation", "Automatización con IA"),
        ("Full-Stack Developer", "Full-Stack Developer", "Desarrollador full-stack"),
        ("Founder / Solution Architect", "Founder / Solution Architect", "Fundador / Arquitecto de soluciones"),
        ("Challenges", "Challenges", "Desafíos"),
        ("Outcomes", "Outcomes", "Resultados"),
        ("Progress", "Progress", "Avance"),
        ("Visit live site", "Visit live site", "Visitar el sitio"),
        ("View on GitHub", "View on GitHub", "Ver en GitHub"),

        // /whoiam services chips
        ("WPBT Modernization, MDCPS", "WPBT Modernization, MDCPS", "Modernización de WPBT, MDCPS"),
        ("SAP ETL optimization, MDCPS", "SAP ETL optimization, MDCPS", "Optimización de ETL de SAP, MDCPS"),
        ("PL Connect, MDCPS", "PL Connect, MDCPS", "PL Connect, MDCPS"),
        ("Order Processing with RabbitMQ", "Order Processing with RabbitMQ", "Procesamiento de pedidos con RabbitMQ"),

        // Home case cards: descriptions (after simplification)
        ("A smart chatbot that lives on your website and answers customer questions instantly — day or night. It handles the repetitive stuff so your team can focus on what matters, and hands off tricky conversations to a real person when needed.",
         "A smart chatbot that lives on your website and answers customer questions instantly — day or night. It handles the repetitive stuff so your team can focus on what matters, and hands off tricky conversations to a real person when needed.",
         "Un chatbot inteligente que vive en tu sitio web y responde al instante las preguntas de tus clientes, de día o de noche. Se encarga de lo repetitivo para que tu equipo se concentre en lo que importa, y pasa las conversaciones difíciles a una persona real cuando hace falta."),
        ("An online booking system that lets your clients pick a time, confirm their appointment, and get it added to your calendar — all without a single phone call or email. Reschedules and cancellations are handled automatically too.",
         "An online booking system that lets your clients pick a time, confirm their appointment, and get it added to your calendar — all without a single phone call or email. Reschedules and cancellations are handled automatically too.",
         "Un sistema de reservas en línea que permite a tus clientes elegir un horario, confirmar su cita y agregarla a tu calendario, todo sin una sola llamada ni correo. Los cambios de fecha y las cancelaciones también se gestionan automáticamente."),
        ("A fully custom website designed to make your business look great and work hard for you. It greets visitors with an AI chatbot, lets them book appointments on the spot, and captures every lead through a secure contact form — all running on its own with no maintenance needed from you.",
         "A fully custom website designed to make your business look great and work hard for you. It greets visitors with an AI chatbot, lets them book appointments on the spot, and captures every lead through a secure contact form — all running on its own with no maintenance needed from you.",
         "Un sitio web totalmente a medida, diseñado para que tu negocio se vea muy bien y trabaje por ti. Recibe a los visitantes con un chatbot de IA, les permite reservar citas al instante y captura cada contacto mediante un formulario seguro, todo funcionando solo y sin mantenimiento de tu parte."),

        // Home case cards: key results (first two per project)
        ("Instant AI-generated responses to customer inquiries, eliminating wait times.", "Instant AI-generated responses to customer inquiries, eliminating wait times.", "Respuestas instantáneas generadas con IA a las consultas de los clientes, sin tiempos de espera."),
        ("Reduced support ticket volume by handling common questions automatically.", "Reduced support ticket volume by handling common questions automatically.", "Menos tickets de soporte al resolver automáticamente las preguntas frecuentes."),
        ("Zero manual scheduling effort — clients book directly from the website.", "Zero manual scheduling effort — clients book directly from the website.", "Cero trabajo manual de agenda: los clientes reservan directamente desde el sitio web."),
        ("Automated email confirmations and calendar invites on every booking.", "Automated email confirmations and calendar invites on every booking.", "Confirmaciones por correo e invitaciones de calendario automáticas en cada reserva."),
        ("Delivered a professional, mobile-responsive web presence with modern UI.", "Delivered a professional, mobile-responsive web presence with modern UI.", "Presencia web profesional, adaptada a móviles y con una interfaz moderna."),
        ("Integrated AI chatbot for instant visitor engagement and lead qualification.", "Integrated AI chatbot for instant visitor engagement and lead qualification.", "Chatbot de IA integrado para atender al instante a los visitantes y calificar contactos."),

        // /whoiam selected work: GeoFixly
        ("GeoFixly — AI Search (GEO) Optimization Platform", "GeoFixly — AI Search (GEO) Optimization Platform", "GeoFixly — Plataforma de optimización para búsqueda con IA (GEO)"),
        ("SaaS that audits a website for readiness to be cited by AI search engines (ChatGPT, Perplexity, Google AI Overviews, Claude) and returns a prioritized, copy-ready fix list. A .NET 10 API runs structural GEO scoring and LLM citation analysis in parallel, then synthesizes one structured recommendation. A Next.js client guides users through diagnose, fix, and verify. Live in production with customer accounts, plans, and Stripe billing.",
         "SaaS that audits a website for readiness to be cited by AI search engines (ChatGPT, Perplexity, Google AI Overviews, Claude) and returns a prioritized, copy-ready fix list. A .NET 10 API runs structural GEO scoring and LLM citation analysis in parallel, then synthesizes one structured recommendation. A Next.js client guides users through diagnose, fix, and verify. Live in production with customer accounts, plans, and Stripe billing.",
         "SaaS que audita un sitio web para ver si está listo para ser citado por los buscadores con IA (ChatGPT, Perplexity, Google AI Overviews, Claude) y devuelve una lista priorizada de correcciones listas para copiar. Una API en .NET 10 ejecuta en paralelo la puntuación estructural GEO y el análisis de citas con LLM, y luego sintetiza una única recomendación estructurada. Un cliente en Next.js guía al usuario por diagnosticar, corregir y verificar. En producción, con cuentas de clientes, planes y cobros con Stripe."),
        ("Live in production at geofixly.com with a Render-hosted .NET API and a Vercel-hosted Next.js client.", "Live in production at geofixly.com with a Render-hosted .NET API and a Vercel-hosted Next.js client.", "En producción en geofixly.com, con una API .NET alojada en Render y un cliente Next.js alojado en Vercel."),
        ("Parallel analysis pipeline (Task.WhenAll) that degrades gracefully instead of failing when the LLM times out or returns invalid JSON.", "Parallel analysis pipeline (Task.WhenAll) that degrades gracefully instead of failing when the LLM times out or returns invalid JSON.", "Pipeline de análisis en paralelo (Task.WhenAll) que se degrada con elegancia, en lugar de fallar, cuando el LLM agota el tiempo o devuelve un JSON inválido."),
        ("Unified authorization: customer login with plan-based abilities, staff roles, and hashed admin keys, covered by route-table regression tests.", "Unified authorization: customer login with plan-based abilities, staff roles, and hashed admin keys, covered by route-table regression tests.", "Autorización unificada: acceso de clientes con permisos según el plan, roles de personal y claves de administración con hash, cubierta por pruebas de regresión de la tabla de rutas."),
        ("1,038 automated tests in the API, plus a Vitest suite and a CI review and docs-sync agent in the frontend.", "1,038 automated tests in the API, plus a Vitest suite and a CI review and docs-sync agent in the frontend.", "1,038 pruebas automatizadas en la API, más una suite de Vitest y un agente de revisión y sincronización de documentación en CI en el frontend."),
        ("Specification-driven delivery: 10 ADRs, per-feature specs, and 19 documented and resolved production issues.", "Specification-driven delivery: 10 ADRs, per-feature specs, and 19 documented and resolved production issues.", "Entrega guiada por especificaciones: 10 ADRs, especificaciones por funcionalidad y 19 incidencias de producción documentadas y resueltas."),
        ("Admin tooling: request tracing, LLM token-usage ledger with margin view, and plan and limit management.", "Admin tooling: request tracing, LLM token-usage ledger with margin view, and plan and limit management.", "Herramientas de administración: trazabilidad de solicitudes, registro de uso de tokens del LLM con vista de margen y gestión de planes y límites."),
        ("Keeping the audit reliable when a paid LLM call is slow, truncated, or malformed.", "Keeping the audit reliable when a paid LLM call is slow, truncated, or malformed.", "Mantener la auditoría fiable cuando una llamada de pago al LLM es lenta, llega truncada o mal formada."),
        ("Designing one authorization model for customers, plan abilities, and staff roles.", "Designing one authorization model for customers, plan abilities, and staff roles.", "Diseñar un único modelo de autorización para clientes, permisos de plan y roles de personal."),
        ("Stripe Checkout, webhooks, and Connect affiliate payouts with idempotent handling.", "Stripe Checkout, webhooks, and Connect affiliate payouts with idempotent handling.", "Stripe Checkout, webhooks y pagos a afiliados con Connect, con procesamiento idempotente."),
        ("Resolving the real visitor IP behind Vercel and Render for rate limiting.", "Resolving the real visitor IP behind Vercel and Render for rate limiting.", "Resolver la IP real del visitante detrás de Vercel y Render para limitar la tasa de solicitudes."),
        ("Cold starts on a low-cost hosting tier, mitigated with keep-warm monitoring.", "Cold starts on a low-cost hosting tier, mitigated with keep-warm monitoring.", "Arranques en frío en un plan de hosting de bajo costo, mitigados con monitoreo que mantiene el servicio activo."),
        ("Keeping API contracts and frontend docs in sync across two repositories.", "Keeping API contracts and frontend docs in sync across two repositories.", "Mantener sincronizados los contratos de la API y la documentación del frontend entre dos repositorios."),

        // /whoiam selected work: RentLens
        ("RentLens — Renew vs Move Lease Simulator", "RentLens — Renew vs Move Lease Simulator", "RentLens — Simulador de renovar o mudarse"),
        ("Mobile-first simulator that helps a household decide whether to renew a lease or move. It computes move-in cash, real net monthly gain, break-even month, and a Yes / Marginal / No verdict, with a cumulative-cost chart. Spanish by default, English available. Single-household tool: one shared state, gated by Basic auth. Multi-user OAuth, rate limiting, and configurable lease terms are still on the roadmap.",
         "Mobile-first simulator that helps a household decide whether to renew a lease or move. It computes move-in cash, real net monthly gain, break-even month, and a Yes / Marginal / No verdict, with a cumulative-cost chart. Spanish by default, English available. Single-household tool: one shared state, gated by Basic auth. Multi-user OAuth, rate limiting, and configurable lease terms are still on the roadmap.",
         "Simulador pensado primero para móvil que ayuda a un hogar a decidir si renueva el contrato de alquiler o se muda. Calcula el efectivo necesario para la mudanza, la ganancia neta mensual real, el mes de equilibrio y un veredicto Sí / Marginal / No, con un gráfico de costo acumulado. En español por defecto, con inglés disponible. Herramienta para un solo hogar: un estado compartido, protegido con Basic auth. OAuth multiusuario, límite de tasa y plazos de contrato configurables siguen en la hoja de ruta."),
        ("Break-even and net-gain math covered by a Vitest suite (12 test files).", "Break-even and net-gain math covered by a Vitest suite (12 test files).", "Los cálculos de punto de equilibrio y ganancia neta están cubiertos por una suite de Vitest (12 archivos de pruebas)."),
        ("Spec-driven build: 5 written specs, 43 commits over 3 days.", "Spec-driven build: 5 written specs, 43 commits over 3 days.", "Desarrollo guiado por especificaciones: 5 especificaciones escritas, 43 commits en 3 días."),
        ("Guided onboarding tour and bilingual ES/EN interface.", "Guided onboarding tour and bilingual ES/EN interface.", "Recorrido guiado de bienvenida e interfaz bilingüe ES/EN."),
        ("Basic-auth gate with same-origin check protecting the single shared state.", "Basic-auth gate with same-origin check protecting the single shared state.", "Acceso con Basic auth y verificación de mismo origen que protege el único estado compartido."),
        ("Modeling real net gain (not just rent delta) so the verdict is honest.", "Modeling real net gain (not just rent delta) so the verdict is honest.", "Modelar la ganancia neta real (no solo la diferencia de alquiler) para que el veredicto sea honesto."),
        ("Keeping a mobile-first flow fast while recalculating a live cost chart.", "Keeping a mobile-first flow fast while recalculating a live cost chart.", "Mantener ágil un flujo pensado para móvil mientras se recalcula un gráfico de costos en vivo."),
        ("Protecting a no-account tool until proper multi-user auth exists.", "Protecting a no-account tool until proper multi-user auth exists.", "Proteger una herramienta sin cuentas hasta que exista una autenticación multiusuario adecuada."),

        // /whoiam selected work: BarberFlow
        ("BarberFlow — Barbershop Booking & Growth SaaS", "BarberFlow — Barbershop Booking & Growth SaaS", "BarberFlow — SaaS de reservas y crecimiento para barberías"),
        ("SaaS for barbershops: client booking with owner approval, dashboard, CRM, in-app and email notifications, no-show tracking, a review engine with Claude-based analysis, and a tier-locked marketing toolkit (Starter / Pro / Premium). Some surfaces (landing, gallery, pricing, automation showcase, Rewards, AI Coach) still run on mock data, and it targets a single shop for now. Source code is private.",
         "SaaS for barbershops: client booking with owner approval, dashboard, CRM, in-app and email notifications, no-show tracking, a review engine with Claude-based analysis, and a tier-locked marketing toolkit (Starter / Pro / Premium). Some surfaces (landing, gallery, pricing, automation showcase, Rewards, AI Coach) still run on mock data, and it targets a single shop for now. Source code is private.",
         "SaaS para barberías: reservas de clientes con aprobación del dueño, panel, CRM, notificaciones en la app y por correo, seguimiento de ausencias, un motor de reseñas con análisis basado en Claude y un kit de marketing bloqueado por nivel (Starter / Pro / Premium). Algunas pantallas (inicio, galería, precios, muestra de automatizaciones, Rewards, AI Coach) aún usan datos de ejemplo, y por ahora apunta a una sola barbería. El código fuente es privado."),
        ("Frontend deployed on Vercel; API containerized for Render.", "Frontend deployed on Vercel; API containerized for Render.", "Frontend desplegado en Vercel; API en contenedor para Render."),
        ("25 architecture decision records and 34 specs document the build.", "25 architecture decision records and 34 specs document the build.", "25 registros de decisiones de arquitectura y 34 especificaciones documentan el desarrollo."),
        ("282 commits between June and October 2026.", "282 commits between June and October 2026.", "282 commits entre junio y octubre de 2026."),
        ("Tier-based feature locking across the marketing toolkit.", "Tier-based feature locking across the marketing toolkit.", "Bloqueo de funciones por nivel en todo el kit de marketing."),
        ("Owner-approval booking flow with notifications and no-show tracking.", "Owner-approval booking flow with notifications and no-show tracking.", "Flujo de reservas con aprobación del dueño, notificaciones y seguimiento de ausencias."),
        ("Gating features by subscription tier without duplicating UI.", "Gating features by subscription tier without duplicating UI.", "Restringir funciones por nivel de suscripción sin duplicar la interfaz."),
        ("Turning free-text reviews into actionable insight with an LLM.", "Turning free-text reviews into actionable insight with an LLM.", "Convertir reseñas en texto libre en información accionable con un LLM."),
    ];
}
