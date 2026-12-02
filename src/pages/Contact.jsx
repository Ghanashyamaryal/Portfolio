import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import emailjs from "@emailjs/browser";
import Page from "../components/layout/Page";
import site from "../data/site";
import { FadeUp, GridLines } from "../components/ui/Primitives";
import { useStation } from "../lib/stage";

const schema = yup.object({
  user_name: yup.string().trim().required("Tell me your name"),
  user_email: yup.string().trim().email("That email doesn't look right").required("I need an email to reply to"),
  message: yup.string().trim().min(10, "A little more detail, please").required("What are you building?"),
});

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="font-mono text-[0.75rem] font-bold">{label}</span>
      {children}
      {error && <span className="mt-1 block font-mono text-[0.7rem] text-[#c8423f]">{error}</span>}
    </label>
  );
}

const inputClass =
  "mt-2 w-full border-0 border-b border-ink/70 bg-transparent pb-2 t-text outline-none transition-colors placeholder:text-ink/30 focus:border-ink";

export default function Contact() {
  const sectionRef = useRef(null);
  const helloRef = useRef(null);
  const formRef = useRef(null);
  const [status, setStatus] = useState("idle");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) });

  // Character stands in front of HELLO and waves.
  useStation(sectionRef, ({ vw, vh }) => {
    const r = helloRef.current?.getBoundingClientRect();
    if (!r) return { visible: false };
    const h = Math.min(vh * 0.62, 560) * (vw < 768 ? 0.62 : 1);
    return { x: r.left + r.width * 0.5, y: r.bottom + h * 0.62, h, pose: "wave", rotY: 0.15 };
  });

  const onSubmit = async (values) => {
    if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
      const body = encodeURIComponent(`${values.message}\n\n— ${values.user_name} (${values.user_email})`);
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent("New project")}&body=${body}`;
      return;
    }
    setStatus("sending");
    try {
      await emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, formRef.current, PUBLIC_KEY);
      setStatus("sent");
      reset();
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  return (
    <Page>
      <section ref={sectionRef} className="relative min-h-screen overflow-hidden px-page pb-[8vh] pt-[13vh]">
        <GridLines />
        <div className="relative grid gap-12 lg:min-h-[78vh] lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <h1 ref={helloRef} className="text-[clamp(5rem,14vw,15rem)] font-bold uppercase leading-[0.82] tracking-[-0.06em]">
              Hello
              <span className="sr-only">. Contact {site.name}</span>
            </h1>
            <div className="h-[38vh] lg:h-auto" aria-hidden="true" />
          </div>

          <div className="lg:col-span-5 lg:col-start-7 lg:self-center">
            <FadeUp className="max-w-[24rem] t-text">
              Tell me about the product, who it&apos;s for and what it has to do. You&apos;ll get a plan and a timeline back.
            </FadeUp>

            <form ref={formRef} onSubmit={handleSubmit(onSubmit)} noValidate className="mt-10 space-y-8">
              <div className="grid gap-8 sm:grid-cols-2">
                <Field label="Name" error={errors.user_name?.message}>
                  <input {...register("user_name")} autoComplete="name" className={inputClass} />
                </Field>
                <Field label="Email" error={errors.user_email?.message}>
                  <input {...register("user_email")} type="email" autoComplete="email" className={inputClass} />
                </Field>
              </div>
              <Field label="Message" error={errors.message?.message}>
                <textarea {...register("message")} rows={3} className={`${inputClass} resize-none`} />
              </Field>
              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="group inline-flex items-center gap-3 bg-sage py-1.5 pl-4 pr-1.5 t-text disabled:opacity-60"
                >
                  {status === "sending" ? "Sending…" : "Send"}
                  <span className="grid h-7 w-7 place-items-center bg-ink text-white transition-transform duration-500 group-hover:rotate-45">↗</span>
                </button>
                <p role="status" className="font-mono text-xs">
                  {status === "sent" && "Thanks! It's in my inbox. Expect a reply within a day."}
                  {status === "error" && (
                    <>
                      That didn&apos;t send.{" "}
                      <a className="underline" href={`mailto:${site.email}`}>
                        Email me directly
                      </a>
                      .
                    </>
                  )}
                </p>
              </div>
            </form>

            <div className="mt-16 flex flex-wrap items-center gap-x-6 gap-y-3 t-text">
              <a href={`mailto:${site.email}`} className="link-u">
                {site.email}
              </a>
              <span className="flex gap-4">
                {site.socials.map((s) => (
                  <a key={s.label} href={s.url} target="_blank" rel="noreferrer" className="hover:underline">
                    {s.label}
                  </a>
                ))}
              </span>
            </div>
          </div>

          <p className="absolute right-0 top-1/2 hidden -translate-y-1/2 rotate-180 t-text [writing-mode:vertical-rl] lg:block">
            {site.status}
          </p>
        </div>
      </section>
    </Page>
  );
}
