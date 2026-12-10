export default function IntegrationPage({ title, description }) {
    return (
        <section className="space-y-3">
            <h1 className="text-2xl font-semibold">{title}</h1>
            <p className="max-w-prose rounded-xl border border-white/15 bg-[#0B3436] p-4 text-zinc-200">{description}</p>
        </section>
    );
}
