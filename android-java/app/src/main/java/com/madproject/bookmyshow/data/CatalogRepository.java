package com.madproject.bookmyshow.data;

import com.madproject.bookmyshow.model.MovieItem;
import com.madproject.bookmyshow.model.SnackItem;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public final class CatalogRepository {
    public static final String[] CITIES = {"Mumbai", "Delhi-NCR", "Bengaluru", "Hyderabad", "Pune", "Chennai", "Kolkata"};

    public static final String[] VENUES = {
            "PVR ICON: Phoenix Palladium, Lower Parel",
            "INOX: Nariman Point (CR2)",
            "Cinepolis: Fun Republic, Andheri West"
    };

    public static final String[] SHOWTIMES = {"10:15 AM", "01:30 PM", "04:45 PM", "07:45 PM", "10:30 PM"};

    public static List<MovieItem> getAllItems() {
        return Arrays.asList(
                new MovieItem("eclipse-horizon", "movies", "Eclipse Horizon", "UA13+", "2h 44m", 9.2, "186.4K", "English, Hindi, Tamil", "Sci-Fi, Adventure", "2D, IMAX 3D, 4DX", "eclipse", false, 240, "Commander Aria Sen leads a salvage crew toward a golden ringed moon after an anomaly cuts off outer stations."),
                new MovieItem("rakshak-midnight", "movies", "Rakshak: Midnight Protocol", "UA16+", "2h 28m", 8.8, "142.1K", "Hindi, Telugu, Tamil", "Action, Thriller", "2D, IMAX 2D", "rakshak", false, 210, "During Mumbai's heaviest monsoon blackout, a counter-intel officer races against dawn to expose a mole."),
                new MovieItem("monsoon-marine", "movies", "Monsoon in Marine Drive", "UA7+", "2h 12m", 8.6, "68.9K", "Hindi, Marathi, English", "Romance, Drama", "2D", "monsoon", false, 180, "An architect restoring an Irani cafe and a radio host collide every Friday at sunset along Marine Drive."),
                new MovieItem("glass-harbor", "movies", "The Glass Harbor", "UA16+", "2h 19m", 8.9, "91.2K", "Malayalam, English, Hindi", "Mystery, Thriller", "2D, Dolby Atmos", "harbor", false, 200, "Three locked brass compasses left on a foggy Fort Kochi jetty lead to a forgotten 1978 shipwreck."),
                new MovieItem("vayu-sky", "movies", "Vayu: Chronicles of the Sky", "U", "1h 58m", 9.0, "74.5K", "Hindi, English, Tamil", "Animation, Fantasy", "2D, 3D, IMAX 3D", "vayu", false, 190, "A young mapmaker apprentice awakens an ancient wind spirit to reunite five drifting temple islands."),
                new MovieItem("haveli-1984", "movies", "Haveli 1984", "A", "2h 06m", 8.1, "54.3K", "Hindi, Rajasthani", "Horror, Mystery", "2D, Dolby Atmos", "haveli", false, 190, "A restoration architect in Jaisalmer discovers every courtyard mirror reflects a different decade."),
                new MovieItem("apex-zero", "movies", "Apex: Zero Margin", "UA13+", "2h 22m", 8.7, "103.8K", "English, Hindi", "Action, Sports", "2D, IMAX 2D, 4DX", "eclipse", false, 260, "A veteran engineer and rookie driver push a hybrid prototype across rain-slicked night circuits."),
                new MovieItem("punjabi-chaos", "movies", "Big Fat Punjabi Chaos", "UA7+", "2h 09m", 7.9, "47.6K", "Hindi, Punjabi", "Comedy, Family", "2D", "monsoon", false, 170, "Two rival wedding planners accidentally book the same Udaipur heritage palace on the same weekend."),
                new MovieItem("neon-ronin", "movies", "Neon Ronin", "UA16+", "2h 16m", 8.7, "82.4K", "English, Hindi, Japanese", "Action, Sci-Fi", "2D, IMAX 2D, 4DX", "rakshak", false, 230, "A retired cyber-courier crosses rain-drenched Tokyo rooftops protecting a vanished syndicate drive."),
                new MovieItem("crimson-octave", "movies", "Crimson Octave", "UA13+", "2h 08m", 8.4, "41.9K", "Hindi, English", "Musical, Drama, Mystery", "2D, Dolby Atmos", "jazz", false, 200, "When a violinist vanishes mid-concert in Kolkata, her apprentice uncovers a hidden concerto message."),
                new MovieItem("desert-mirage", "movies", "Mirage of Jaisalmer", "UA13+", "2h 34m", 8.3, "58.2K", "Hindi, Telugu, Tamil", "Adventure, Action, Mystery", "2D, IMAX 2D", "haveli", false, 210, "Two rival historians team up in a desert storm to uncover a lost royal caravan map."),
                new MovieItem("dadar-train", "movies", "Last Train from Dadar", "UA7+", "1h 54m", 8.5, "37.6K", "Hindi, Marathi", "Drama, Comedy, Romance", "2D", "monsoon", false, 160, "An unplanned midnight delay turns four strangers into lifelong friends sharing playlists until sunrise."),
                new MovieItem("chronos-drift", "movies", "Chronos Drift (Upcoming)", "UA13+", "2h 31m", 8.9, "94.2K", "English, Hindi, Tamil", "Sci-Fi, Thriller", "2D, IMAX 3D", "eclipse", false, 250, "A quantum clockmaker discovers a 12-second loop beneath a Mumbai metro tunnel."),
                new MovieItem("shadow-dynasty", "movies", "Shadow Dynasty (Upcoming)", "UA16+", "2h 48m", 9.1, "128.5K", "Hindi, Telugu, Tamil", "Action, Drama", "2D, IMAX 2D", "haveli", false, 240, "Two rival desert archers forge a pact to defend an ancient trade pass before the winter eclipse."),
                new MovieItem("starlight-2099", "movies", "Starlight Express 2099", "U", "2h 02m", 8.5, "62.8K", "English, Hindi", "Animation, Fantasy", "2D, 3D", "vayu", false, 180, "A young mechanic boards an interstellar sleeper train carrying lost wishes between floating moons."),
                new MovieItem("prem-nordic", "stream", "Echoes of Reykjavik", "UA16+", "1h 52m", 8.4, "19.8K", "English", "Drama, Mystery", "4K UHD", "nordic", true, 149, "An acoustic ecologist uncovers a repeating broadcast from an abandoned Icelandic weather buoy."),
                new MovieItem("prem-jazz", "stream", "The Midnight Saxophone", "UA13+", "2h 04m", 8.7, "24.3K", "English, Hindi", "Musical, Crime", "4K UHD", "jazz", true, 179, "Inside a 1968 Kolkata basement jazz lounge, a saxophonist moonlights as a courier."),
                new MovieItem("prem-kyoto", "stream", "Kyoto Paper Lanterns", "U", "1h 46m", 9.1, "15.2K", "Japanese, English", "Animation, Drama", "HD", "vayu", true, 119, "A lantern painter and her grandfather restore wishes written by strangers each autumn."),
                new MovieItem("prem-protocol", "stream", "Protocol Zero: The Leak", "UA16+", "2h 11m", 8.3, "31.5K", "English, Hindi", "Thriller, Sci-Fi", "4K UHD", "harbor", true, 199, "Three junior security analysts uncover an override buried inside an open-source banking kernel."),
                new MovieItem("evt-concert", "events", "Neon Orchestra Live Tour", "All Ages", "3h 00m", 9.4, "28.7K", "Hindi, English", "Music, Live", "Arena", "concert", false, 1499, "Open air stadium showcase featuring a 24-piece live string orchestra and laser production."),
                new MovieItem("evt-comedy", "events", "No Filter Live: Stand-Up", "18+", "1h 30m", 9.1, "16.4K", "English, Hindi", "Comedy, Stand-Up", "Club", "comedy", false, 599, "Fresh crowd work, corporate survival stories, and chaotic family chronicles taped live."),
                new MovieItem("evt-symphony", "events", "Bollywood Unplugged Symphony", "All Ages", "2h 45m", 9.2, "14.5K", "Hindi, English", "Music, Live", "Open Lawn", "concert", false, 1299, "Timeless Hindi classics reimagined with a 30-piece live symphony ensemble."),
                new MovieItem("spt-t20", "sports", "Premier T20 Night Clash", "All Ages", "4h 00m", 9.5, "64.2K", "English, Hindi", "Cricket, Sports", "Stadium", "cricket", false, 999, "Championship thriller under blazing floodlights with live DJ innings breaks and fireworks."),
                new MovieItem("spt-derby", "sports", "Super League Football Derby", "All Ages", "2h 15m", 9.0, "22.3K", "English, Hindi", "Football, Sports", "Stadium", "cricket", false, 499, "The fiercest coastal derby returns under floodlights with fan zones and halftime music.")
        );
    }

    public static List<MovieItem> filterByCategory(String category) {
        List<MovieItem> out = new ArrayList<>();
        for (MovieItem m : getAllItems()) {
            if ("premiere".equals(category) && m.premiere) out.add(m);
            else if (category.equals(m.category)) out.add(m);
        }
        return out;
    }

    public static List<SnackItem> getSnacks() {
        return Arrays.asList(
                new SnackItem("s1", "Classic Tub Combo", "Large Popcorn + 2 Cold Drinks", 490),
                new SnackItem("s2", "Cheese & Nachos Duo", "Cheese Popcorn + Loaded Nachos", 620),
                new SnackItem("s3", "Salted Caramel Popcorn (L)", "Sea-salt caramel cinema kernels", 340),
                new SnackItem("s4", "Masala Samosa (2 pcs)", "With mint & tamarind chutney", 180)
        );
    }

    public static int calculateDiscount(String code, int baseAndFnb) {
        if (code == null) return 0;
        String c = code.trim().toUpperCase();
        if ("BMSFIRST".equals(c) && baseAndFnb >= 300) return 100;
        if ("SAVE150".equals(c) && baseAndFnb >= 750) return 150;
        if ("POPCORN".equals(c) && baseAndFnb >= 400) return Math.min(120, Math.round(baseAndFnb * 0.20f));
        return 0;
    }
}
