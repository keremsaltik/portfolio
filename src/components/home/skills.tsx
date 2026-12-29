import type { Portfolio } from "@/lib/portfolio-service";

export function Skills({ skills, title }: { skills: Portfolio["skills"]; title: string }) {
  if (skills.length === 0) return null;
  return (
    <section className="wrap skills">
      <h2 className="section-title">{title}</h2>
      <dl className="reveal">
        {skills.map((skill) => (
          <div key={skill.id} className="skill">
            <dt>{skill.category}</dt>
            <dd>{skill.items}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
