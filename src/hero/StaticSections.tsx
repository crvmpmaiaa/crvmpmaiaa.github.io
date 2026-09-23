import { SERVICES } from "@/portal/services";
import { PROJECTS, WORK_MORE } from "@/portal/work";

/**
 * What the scroll film shows inside the laptop and over the hand, set as plain sections for reduced motion and
 * for devices without WebGL 2. Nothing moves; everything is here.
 */
export function StaticSections() {
  return (
    <>
      <section className="still-sec" id="services" aria-labelledby="still-services">
        <h2 className="still-sec__title" id="still-services">What we build</h2>
        <ul className="still-sec__services">
          {SERVICES.map((s) => (
            <li key={s.title} className="still-service">
              <img src={s.image} alt={s.alt} width={1200} height={1200} loading="lazy" />
              <div>
                <h3>{s.title}</h3>
                <p className="still-service__lead">{s.lead}</p>
                <ul>{s.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="still-sec" aria-labelledby="still-work">
        <h2 className="still-sec__title" id="still-work">Selected work</h2>
        <ul className="still-sec__work">
          {PROJECTS.map((p) => (
            <li key={p.slug} className="still-work">
              <a href={`/work/${p.slug}`}>
                <span className="still-work__phone"><img src={p.image} alt="" width={900} height={1950} loading="lazy" /></span>
                <span className="still-work__kind">{p.kind}</span>
                <h3>{p.name}</h3>
                <span className="still-work__story">Read the story</span>
              </a>
            </li>
          ))}
        </ul>
        <p><a className="cta" href={WORK_MORE.href}>{WORK_MORE.label}</a></p>
      </section>
    </>
  );
}
