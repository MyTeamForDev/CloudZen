My site and my API live in two different places.

The Blazor app is served by Azure Static Web Apps. The API is an Azure Function on its own host. In production, the browser calls that Function directly. There is no reverse proxy in between.

That choice has a price. I had to allow the Function's address in the Content-Security-Policy. The Function has to handle CORS, rate limiting and security headers itself, because nothing in front of it will.

A reverse proxy would hide that address and take on some of that work. An API gateway would add policy on top. I skipped both. At my size, one more moving part costs more than it saves.

Picking a component is not about what it does. It's about which jobs you are willing to do yourself.
