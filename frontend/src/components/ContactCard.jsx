import { memo } from 'react';

export const ContactCard = memo(function ContactCard({
  icon,
  title,
  description,
  value,
  href = null
}) {
  return (
    <article className="contact-channel-card scroll-reveal revealed">
      <div className="contact-channel-icon" aria-hidden="true">
        {icon}
      </div>
      <h3>{title}</h3>
      <p className="contact-channel-desc">{description}</p>
      <div className="contact-channel-value">
        {href ? <a href={href}>{value}</a> : <span>{value}</span>}
      </div>
    </article>
  );
});
