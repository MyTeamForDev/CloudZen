namespace CloudZen.Common.Localization;

/// <summary>All translated UI copy: key, English, Spanish. Keep brand names and phone numbers out of here.</summary>
internal static partial class Strings
{
    // Each area keeps its copy in its own file (Strings.Home.cs, ...), so areas never touch the same lines.
    private static readonly Lazy<Dictionary<string, (string En, string Es)>> Map = new(Build);

    private static Dictionary<string, (string En, string Es)> Build()
    {
        Dictionary<string, (string En, string Es)> map = new();
        foreach ((string Key, string En, string Es)[] area in new[] { Core, Home, Services, Booking, Pages, Chat, Cases })
        {
            foreach ((string key, string en, string es) in area)
            {
                if (!map.TryAdd(key, (en, es)))
                    throw new InvalidOperationException($"Duplicate copy key: {key}");
            }
        }

        return map;
    }

    private static readonly (string Key, string En, string Es)[] Core =
    [
        ("nav.hire", "Hire me", "Contrátame"),
        ("nav.services", "Services", "Servicios"),
        ("nav.work", "Our Work", "Nuestro trabajo"),
        ("nav.blog", "Blog", "Blog"),
        ("nav.about", "About", "Nosotros"),
        ("nav.faq", "FAQ", "Preguntas"),
        ("cta.proposal", "Request your free proposal", "Pide tu propuesta gratis"),
        ("nav.home", "CloudZen — Home", "CloudZen — Inicio"),
        ("nav.logoAlt", "SmartSystems — CloudZen", "SmartSystems — CloudZen"),
        ("nav.menu.close", "Close menu", "Cerrar menú"),
        ("nav.menu.open", "Open menu", "Abrir menú"),
        ("nav.main", "Main navigation", "Navegación principal"),
        ("nav.mobile", "Mobile navigation", "Navegación móvil"),
        ("lang.label", "Language", "Idioma"),
        ("footer.home", "CloudZen Home", "CloudZen Inicio"),
        ("footer.tagline", "Technology that works — so you can focus on growing. We build websites and AI assistants, automate workflows, and deliver custom software.", "Tecnología que funciona, para que te enfoques en crecer. Creamos sitios web y asistentes de IA, automatizamos procesos y entregamos software a la medida."),
        ("footer.links", "Quick Links", "Enlaces"),
        ("footer.nav", "Footer navigation", "Navegación del pie de página"),
        ("footer.team", "The Team", "El equipo"),
        ("footer.contact", "Contact", "Contacto"),
        ("footer.connect", "Connect", "Conecta"),
        ("footer.rights", "All rights reserved.", "Todos los derechos reservados."),
        ("footer.privacy", "Privacy Policy", "Política de privacidad"),
        ("footer.terms", "Terms of Service", "Términos del servicio"),
        ("hero.eyebrow", "Custom software · Automation · AI", "Software a medida · Automatización · IA"),
        ("hero.h1a", "Stop running your business", "Deja de manejar tu negocio"),
        ("hero.h1b", "by hand.", "a mano."),
        ("hero.lead", "We build the websites, AI assistants, automations and custom apps that take manual work off your plate, designed around how your business actually works.", "Creamos los sitios web, asistentes de IA, automatizaciones y apps a medida que te quitan el trabajo manual, diseñados según cómo funciona realmente tu negocio."),
        ("hero.micro", "Free 30-min call · Written fixed-price proposal · English and Spanish", "Llamada gratis de 30 min · Propuesta escrita a precio fijo · En inglés y español"),
        ("hero.built", "See what we've built", "Mira lo que hemos construido"),
        ("hero.carousel", "Examples of what we build", "Ejemplos de lo que construimos"),
        ("hero.quote", "Quote assistant", "Asistente de cotizaciones"),
        ("hero.live", "Live", "En vivo"),
        ("hero.q1", "Hi, can I get a quote for next week?", "Hola, ¿pueden darme una cotización para la próxima semana?"),
        ("hero.q2", "Of course. Two quick questions, then you get a written estimate.", "Claro. Dos preguntas rápidas y recibes un estimado por escrito."),
        ("hero.handled", "Handled for you", "Nosotros nos encargamos"),
        ("hero.lead.captured", "Lead captured", "Contacto registrado"),
        ("hero.done", "Done", "Listo"),
        ("hero.est.drafted", "Estimate drafted", "Estimado redactado"),
        ("hero.followup.sched", "Follow-up scheduled", "Seguimiento programado"),
        ("hero.mon9", "Mon 9:00", "Lun 9:00"),
        ("hero.workflow", "Follow-up workflow", "Flujo de seguimiento"),
        ("hero.automation", "Automation", "Automatización"),
        ("hero.newlead", "New lead", "Nuevo contacto"),
        ("hero.newlead.sub", "Arrives from your website form", "Llega desde el formulario de tu sitio"),
        ("hero.prop.drafted", "Proposal drafted", "Propuesta redactada"),
        ("hero.prop.sub", "Written, fixed price", "Por escrito, precio fijo"),
        ("hero.remind", "Reminder set for Mon 9:00", "Recordatorio para el lunes 9:00"),
        ("hero.bg", "Runs in the background, no copy-paste between tools.", "Corre en segundo plano, sin copiar y pegar entre herramientas."),
        ("hero.dash", "Business dashboard", "Panel del negocio"),
        ("hero.sample", "Sample data", "Datos de ejemplo"),
        ("hero.newleads", "New leads", "Contactos nuevos"),
        ("hero.openquotes", "Open quotes", "Cotizaciones abiertas"),
        ("hero.followups", "Follow-ups", "Seguimientos"),
        ("hero.perday", "Requests per day", "Solicitudes por día"),
        ("hero.clientapp", "Client app", "App de clientes"),
        ("hero.customapp", "Custom app", "App a medida"),
        ("hero.search", "Search clients", "Buscar clientes"),
        ("hero.est.req", "Estimate requested", "Estimado solicitado"),
        ("hero.new", "New", "Nuevo"),
        ("hero.prop.sent", "Proposal sent", "Propuesta enviada"),
        ("hero.quoted", "Quoted", "Cotizado"),
        ("hero.visit", "Visit booked", "Visita agendada"),
        ("hero.scheduled", "Scheduled", "Agendado"),
        ("hero.newreq", "New request", "Nueva solicitud"),
        ("hero.tab.quote", "Quote", "Cotizar"),
        ("hero.tab.workflow", "Workflow", "Flujo"),
        ("hero.tab.reports", "Reports", "Reportes"),
        ("hero.tab.apps", "Apps", "Apps"),
        ("hero.show.quote", "Show Quote assistant", "Ver Asistente de cotizaciones"),
        ("hero.show.workflow", "Show Follow-up workflow", "Ver Flujo de seguimiento"),
        ("hero.show.dash", "Show Business dashboard", "Ver Panel del negocio"),
        ("hero.show.app", "Show Client app", "Ver App de clientes"),
        ("hero.play", "Play examples", "Reproducir ejemplos"),
        ("hero.pause", "Pause examples", "Pausar ejemplos"),
        ("hero.slide.1", "1 of 4", "1 de 4"),
        ("hero.slide.2", "2 of 4", "2 de 4"),
        ("hero.slide.3", "3 of 4", "3 de 4"),
        ("hero.slide.4", "4 of 4", "4 de 4"),
        ("form.title", "Request your free proposal", "Pide tu propuesta gratis"),
        ("form.sub", "Three quick fields. I reply within 24 hours with a written, fixed-price proposal.", "Tres campos rápidos. Respondo en 24 horas con una propuesta escrita a precio fijo."),
        ("form.name", "Your name", "Tu nombre"),
        ("form.contact", "WhatsApp, phone or email", "WhatsApp, teléfono o correo"),
        ("form.contact.ph", "786 555 0100 or you@example.com", "786 555 0100 o tu@ejemplo.com"),
        ("form.need", "What do you need?", "¿Qué necesitas?"),
        ("form.choose", "Choose one", "Elige una"),
        ("form.need.start", "A website that brings customers (Start)", "Un sitio web que traiga clientes (Start)"),
        ("form.need.grow", "An assistant or automation for my business (Grow)", "Un asistente o automatización para mi negocio (Grow)"),
        ("form.need.found", "To be found on Google and AI search (Be found)", "Que me encuentren en Google y en buscadores de IA (Be found)"),
        ("form.need.build", "A custom app or system (Build)", "Una app o sistema a medida (Build)"),
        ("form.need.unsure", "Not sure yet", "Aún no estoy seguro"),
        ("form.err.title", "Unable to send your request", "No pudimos enviar tu solicitud"),
        ("form.err.email", "Email us directly", "Escríbenos por correo"),
        ("form.err.failed", "Failed to send your request. Please try again.", "No se pudo enviar tu solicitud. Inténtalo de nuevo."),
        ("form.err.unexpected", "An unexpected error occurred. Please try again later.", "Ocurrió un error inesperado. Inténtalo más tarde."),
        ("form.sending", "Sending...", "Enviando..."),
        ("form.nospam", "No spam. English and Spanish.", "Sin spam. En inglés y español."),
        ("form.ok.title", "Got it, thank you", "Recibido, gracias"),
        ("form.ok.body", "I will reply within 24 hours with your written proposal. Want to talk sooner?", "Te responderé en 24 horas con tu propuesta escrita. ¿Prefieres hablar antes?"),
        ("form.ok.cal", "Pick a time for a free 30-min call", "Elige un horario para una llamada gratis de 30 min"),
        ("form.v.name", "Please enter your name", "Escribe tu nombre"),
        ("form.v.namelen", "Name is too long (max 100 characters)", "El nombre es muy largo (máx. 100 caracteres)"),
        ("form.v.contact", "Please enter your WhatsApp, phone or email", "Escribe tu WhatsApp, teléfono o correo"),
        ("form.v.long", "That is too long", "Es demasiado largo"),
        ("form.v.contactinvalid", "Please enter a valid WhatsApp, phone or email", "Escribe un WhatsApp, teléfono o correo válido"),
        ("form.v.need", "Please choose what you need", "Elige lo que necesitas"),
        ("lang.suggest", "Prefer this site in Spanish?", "¿Prefieres ver este sitio en español?"),
        ("lang.yes", "Yes, Spanish", "Sí, español"),
        ("lang.no", "No thanks", "No, gracias"),
        ("wa.chat", "Chat on WhatsApp", "Escríbenos por WhatsApp"),
        ("Failed to send email.", "Failed to send email.", "No se pudo enviar el correo."),
        ("Unable to connect to email service. Please check your internet connection.", "Unable to connect to email service. Please check your internet connection.", "No pudimos conectar con el servicio de correo. Revisa tu conexión a internet."),
        ("Request timed out. Please try again.", "Request timed out. Please try again.", "La solicitud tardó demasiado. Inténtalo de nuevo."),
        ("An unexpected error occurred. Please try again later.", "An unexpected error occurred. Please try again later.", "Ocurrió un error inesperado. Inténtalo más tarde."),
    ];

    public static string Get(string key, bool spanish)
    {
        if (!Map.Value.TryGetValue(key, out (string En, string Es) pair))
            return key;

        return spanish && pair.Es.Length > 0 ? pair.Es : pair.En;
    }
}
