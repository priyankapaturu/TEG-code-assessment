import React, { useEffect, useState } from "react";
import "./App.css";

/**
 * Event Finder code assessment
 * --------------------------------------------------
 * Fetches event & venue data from TEG API with local fallback.
 * Displays a filtered list of events based on the selected venue.
 */

const REMOTE_API =
  "https://api.allorigins.win/raw?url=" +
  encodeURIComponent(
    "https://teg-coding-challenge.s3.ap-southeast-2.amazonaws.com/events/event-data.json"
  );

const LOCAL_FALLBACK = "/assets/event-data-fallback.json"; // Local JSON for fallback

function App() {
  // Intialize the State
  const [events, setEvents] = useState([]);
  const [venues, setVenues] = useState([]);
  const [selectedVenue, setSelectedVenue] = useState("");
  const [error, setError] = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);

  // Fetch Data frm API
  useEffect(() => {
    const fetchEvents = async (url, isFallback = false) => {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to fetch data.");

        const data = await response.json();
        const eventList = Array.isArray(data.events) ? data.events : [];
        const venueList = Array.isArray(data.venues) ? data.venues : [];

        setEvents(eventList);
        setVenues(venueList);

        // Default to first venue
        if (venueList.length > 0) setSelectedVenue(venueList[0].id);

        setError(null);
        setUsingFallback(isFallback);
      } catch (err) {
        console.error("Error fetching events:", err);
        if (!isFallback) {
          console.warn("Falling back to local data...");
          fetchEvents(LOCAL_FALLBACK, true);
        } else {
          setError("Unable to load events from both sources.");
        }
      }
    };

    fetchEvents(REMOTE_API);
  }, []);

  // Helpers
  const getVenueName = (id) =>
    venues.find((venue) => venue.id === id)?.name || "Unknown Venue";

  const filteredEvents = events.filter(
    (event) => event.venueId === Number(selectedVenue)
  );

  // Render data from external source
  return (
    <div className="app-container">
      <h1 className="app-title">TEG Event Finder</h1>

      {error ? (
        <p className="error-message">{error}</p>
      ) : (
        <>
          {usingFallback && (
            <p className="info-message"> Showing fallback local data</p>
          )}

          {venues.length > 0 ? (
            <>
              <select
                className="venue-select"
                value={selectedVenue}
                onChange={(e) => setSelectedVenue(e.target.value)}
              >
                {venues.map((venue) => (
                  <option key={venue.id} value={venue.id}>
                    {venue.name}
                  </option>
                ))}
              </select>

              <div className="event-grid">
                {filteredEvents.map((event) => (
                  <div key={event.id} className="event-card">
                    <h3 className="event-name">{event.name}</h3>
                    <p className="event-details">
                       {" "}
                      {event.startDate
                        ? new Date(event.startDate).toLocaleString()
                        : "TBA"}
                      <br />
                       {getVenueName(event.venueId)}
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="info-message">No venues found in data.</p>
          )}
        </>
      )}
    </div>
  );
}

export default App;
