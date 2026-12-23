using CloudZen.Features.Landing.Models;

namespace CloudZen.Features.Landing.Services;

/// <summary>
/// Service for managing and retrieving professional service offerings.
/// This service centralizes service data management and can be extended to load from external sources (API, database, JSON files, etc.).
/// </summary>
public class ServiceOfferingsService : IServiceOfferingsService
{
    /// <summary>
    /// Retrieves all professional services offered.
    /// </summary>
    /// <returns>A list of ServiceInfo objects representing the service portfolio.</returns>
    public List<ServiceInfo> GetAllServices()
    {
        return GetServicesData();
    }

    /// <summary>
    /// Central method containing all service data.
    /// Icon values are Bootstrap Icon class names (without the "bi-" prefix is added in the component).
    /// </summary>
    /// <returns>Complete list of services.</returns>
    private List<ServiceInfo> GetServicesData()
    {
        return
        [
            new ServiceInfo("bi-laptop", "svc.offer.1.title",
                "svc.offer.1.desc"),

            new ServiceInfo("bi-cloud-arrow-up", "svc.offer.2.title",
                "svc.offer.2.desc"),

            new ServiceInfo("bi-rocket-takeoff", "svc.offer.3.title",
                "svc.offer.3.desc"),

            new ServiceInfo("bi-speedometer2", "svc.offer.4.title",
                "svc.offer.4.desc"),

            new ServiceInfo("bi-bar-chart-line", "svc.offer.5.title",
                "svc.offer.5.desc"),

            new ServiceInfo("bi-robot", "svc.offer.6.title",
                "svc.offer.6.desc"),

            new ServiceInfo("bi-people", "svc.offer.7.title",
                "svc.offer.7.desc"),

            new ServiceInfo("bi-shield-check", "svc.offer.8.title",
                "svc.offer.8.desc"),

            new ServiceInfo("bi-arrow-repeat", "svc.offer.9.title",
                "svc.offer.9.desc")
        ];
    }
}
