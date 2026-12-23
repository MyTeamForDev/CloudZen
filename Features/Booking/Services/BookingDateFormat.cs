namespace CloudZen.Features.Booking.Services;

/// <summary>Language-aware date text. The app runs with InvariantGlobalization, so month and weekday names come from explicit tables.</summary>
public static class BookingDateFormat
{
    private static readonly string[] MonthsEn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    private static readonly string[] MonthsEs = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    private static readonly string[] ShortMonthsEn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    private static readonly string[] ShortMonthsEs = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    private static readonly string[] DaysEn = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    private static readonly string[] DaysEs = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
    private static readonly string[] ShortDaysEn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    private static readonly string[] ShortDaysEs = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

    /// <summary>Weekday headers for the calendar grid, Monday first.</summary>
    public static string[] WeekdayHeaders(bool spanish) =>
        spanish ? ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    /// <summary>"January 2026" / "enero 2026".</summary>
    public static string MonthYear(DateTime date, bool spanish) =>
        $"{(spanish ? MonthsEs : MonthsEn)[date.Month - 1]} {date.Year}";

    /// <summary>"Monday, January 05, 2026" / "lunes, 5 de enero de 2026".</summary>
    public static string Long(DateTime date, bool spanish) => spanish
        ? $"{DaysEs[(int)date.DayOfWeek]}, {date.Day} de {MonthsEs[date.Month - 1]} de {date.Year}"
        : $"{DaysEn[(int)date.DayOfWeek]}, {MonthsEn[date.Month - 1]} {date.Day:00}, {date.Year}";

    /// <summary>"Mon, Jan 05, 2026" / "lun, 5 ene 2026".</summary>
    public static string Short(DateTime date, bool spanish) => spanish
        ? $"{ShortDaysEs[(int)date.DayOfWeek]}, {date.Day} {ShortMonthsEs[date.Month - 1]} {date.Year}"
        : $"{ShortDaysEn[(int)date.DayOfWeek]}, {ShortMonthsEn[date.Month - 1]} {date.Day:00}, {date.Year}";
}
