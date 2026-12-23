import { ArrowRight, Check } from "lucide-react";
import { ServiceTiltCard } from "@/components/service-tilt-card";
import { getServiceIcon } from "@/lib/service-icons";

export interface ServiceGridItem {
  slug: string;
  title: string;
  description: string;
  examples: readonly string[];
}

export function ServicesGrid({ services }: { services: readonly ServiceGridItem[] }) {
  if (services.length === 0) {
    return (
      <div className="service-cards-empty" role="status">
        <h3>Daftar jenis website sedang diperbarui</h3>
        <p>Hubungi tim kami lewat bagian kontak untuk membahas jenis website yang sesuai dengan bisnis Anda.</p>
        <a className="button" href="#contact">
          Konsultasi kebutuhan website
        </a>
      </div>
    );
  }

  return (
    <div className="service-cards">
      {services.map(({ slug, title, description, examples }, index) => {
        const Icon = getServiceIcon(slug);
        const isFeatured = slug === "website-custom";

        return (
          <ServiceTiltCard
            className={`service-card${isFeatured ? " is-featured" : ""}`}
            href={`/layanan/${slug}`}
            key={slug}
          >
            <span className="service-card-backdrop" aria-hidden="true">
              <span className="service-card-glare" />
              <span className="service-card-watermark">
                <Icon size={148} strokeWidth={1.25} />
              </span>
            </span>
            <span className="service-card-top">
              <span className="service-card-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
            </span>
            <h3>{title}</h3>
            <p className="service-card-description">{description}</p>
            <ul className="service-card-list" aria-label="Cakupan layanan">
              {examples.map((example) => (
                <li key={example}>
                  <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                  <span>{example}</span>
                </li>
              ))}
            </ul>
            <span className="service-card-cta">
              <span>Lihat detail layanan</span>
              <ArrowRight className="service-card-cta-icon" size={16} aria-hidden="true" />
            </span>
          </ServiceTiltCard>
        );
      })}
    </div>
  );
}
