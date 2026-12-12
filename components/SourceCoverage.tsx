import { useMemo } from "react";
import type { Listing, Search } from "../shared/schema";
import type { prepareSearch } from "../shared/search";
import { sourceCoverage } from "../shared/source-coverage";

type Props = {
  listings: Listing[];
  filters: Search;
  now: number;
  prepared: ReturnType<typeof prepareSearch>;
};

export default function SourceCoverage({
  listings,
  filters,
  now,
  prepared,
}: Props) {
  const { originKey, originLabel, maxMinutes } = filters;
  const report = useMemo(
    () => sourceCoverage(listings, { originKey, maxMinutes }, now, prepared),
    [listings, originKey, maxMinutes, now, prepared],
  );
  return (
    <section className="panel" aria-labelledby="nearby-source-coverage">
      <h2 id="nearby-source-coverage">Nearby inventory by source</h2>
      <p>
        About{" "}
        {maxMinutes % 60 === 0 ? `${maxMinutes / 60} hr` : `${maxMinutes} min`}{" "}
        from {originLabel || originKey}. Everyday defaults cover 1960–1989
        Mustangs, Camaros and Corvettes listed as active, pending or unknown,
        excluding auctions. Near-limit trips and advertised cities qualify. Only
        the starting city and time limit carry over from your search.
      </p>
      {report.sources.length ? (
        <>
          <p>
            <strong>
              {report.nearbyAds} nearby {report.nearbyAds === 1 ? "ad" : "ads"}{" "}
              · {report.nearbyGroups} vehicle{" "}
              {report.nearbyGroups === 1 ? "group" : "groups"}
            </strong>{" "}
            · {report.exclusiveGroups} on one source · {report.sharedGroups} on
            multiple sources
          </p>
          <div className="table-wrap">
            <table aria-label="Nearby vehicle groups and ad coverage by source">
              <thead>
                <tr>
                  <th scope="col">Source</th>
                  <th scope="col">Nearby groups</th>
                  <th scope="col">Only here</th>
                  <th scope="col">Shared</th>
                  <th scope="col">Nearby ads</th>
                  <th scope="col">Vehicle city</th>
                  <th scope="col">Known ask</th>
                  <th scope="col">Stale / retained ads</th>
                </tr>
              </thead>
              <tbody>
                {report.sources.map((s) => (
                  <tr key={s.sourceId}>
                    <th scope="row">{s.sourceName}</th>
                    <td>{s.nearbyGroups}</td>
                    <td>{s.exclusiveGroups}</td>
                    <td>{s.sharedGroups}</td>
                    <td>{s.nearbyAds}</td>
                    <td>{s.vehicleCityAds}</td>
                    <td>{s.knownAskAds}</td>
                    <td>
                      {s.staleAds} / {s.retainedAds}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Each group counts once per source with a qualifying nearby ad. “Only
            here” means one such source. Unlinked cross-listings can inflate
            these counts. Vehicle city and known asking price count nearby ads
            with those details. Stale counts cover all retained ads, including
            distant vehicles and auctions.
          </p>
        </>
      ) : (
        <p>No retained ads to compare yet.</p>
      )}
    </section>
  );
}
