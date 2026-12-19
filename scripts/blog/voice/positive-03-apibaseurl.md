My booking form told customers: "We received an empty response from the server."

The server never said that. The server never heard anything.

I checked the Azure Function first. It was healthy. Logs were clean. Application Insights showed zero requests for the booking endpoint.

The bug was in the browser, not the backend. In production, every service in my app needs its own absolute API address. The booking service didn't have one. It fell back to a relative `/api`, which pointed at my static site. My static site has no backend behind it, so the request went nowhere.

Nothing failed loudly. A missing setting quietly became a different address.

The fix was one line of config. Finding it took longer, because I kept looking at the service that was working.

A healthy service tells you nothing about whether anyone can reach it.
