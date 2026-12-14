import { useEffect, useRef, useState } from "react";
import { courseList } from "../data/courses.js";
import { navigate } from "../App.jsx";

const EMAIL = "mohanprabha9174@gmail.com";

function siteLink() {
  return `${window.location.origin}/`;
}

function totals() {
  return courseList.reduce(
    (t, c) => ({
      questions: t.questions + c.tests.reduce((s, x) => s + x.questions.length, 0),
      exams: t.exams + c.tests.length,
      frqs: t.frqs + c.frqs.length
    }),
    { questions: 0, exams: 0, frqs: 0 }
  );
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers and some school-managed ones block the clipboard API.
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    area.remove();
    return ok;
  }
}

function CopyButton({ text, label, className = "primary-btn" }) {
  const [state, setState] = useState("idle");
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onClick = async () => {
    const ok = await copyText(text);
    setState(ok ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  };

  return (
    <button className={`${className} copy-btn`} onClick={onClick} data-state={state}>
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Select and copy it" : label}</span>
    </button>
  );
}

export default function Teachers() {
  const t = totals();
  const link = siteLink();

  const announcement = [
    `Free practice for the AP exam: ${link}`,
    "",
    "1. Take a full practice exam to see which units you're weakest in.",
    "2. Build a short quiz from just those units.",
    "3. Write FRQs and get feedback on the rubric points you missed.",
    "",
    "You can start without an account. Make a free account to save your scores on every device."
  ].join("\n");

  const colleagueSubject = "Free AP CS practice site for your students";
  const colleagueBody = [
    "Hi,",
    "",
    `I wanted to pass along AP Study Path, a free practice site for AP CSP, AP CSA, and AP Cybersecurity: ${link}`,
    "",
    `It has ${t.questions} practice questions, ${t.exams} full-length exams, and ${t.frqs} free-response questions scored against a rubric. There are no ads, and students can start without an account.`,
    "",
    "It might be useful for your classes before the May exams."
  ].join("\n");

  const mailto = `mailto:?subject=${encodeURIComponent(colleagueSubject)}&body=${encodeURIComponent(colleagueBody)}`;

  return (
    <section className="page teachers-page">
      <div className="hero teachers-hero">
        <div className="hero-copy">
          <p className="eyebrow">For AP CS teachers</p>
          <h1>Free AP CS practice your class can start today.</h1>
          <p className="hero-text">
            {t.questions} practice questions, {t.exams} full-length exams, and {t.frqs} free-response questions with rubrics for AP CSP, AP CSA, and AP Cybersecurity. No ads, and students can practice without an account.
          </p>
          <div className="hero-actions">
            <CopyButton text={link} label="Copy the class link" />
            <a className="secondary-btn" href={`mailto:${EMAIL}?subject=${encodeURIComponent("AP Study Path for my class")}`}>Email the creator</a>
          </div>
        </div>

        <figure className="announce-card card" aria-labelledby="announce-title">
          <div className="announce-head">
            <h2 id="announce-title">Post this to your class</h2>
            <CopyButton text={announcement} label="Copy post" className="ghost-btn small-btn" />
          </div>
          <pre className="announce-text">{announcement}</pre>
          <p className="announce-note muted small">Works in Google Classroom, Canvas, Schoology, or an email to students.</p>
        </figure>
      </div>

      <section className="teachers-courses" aria-labelledby="teachers-courses-title">
        <h2 id="teachers-courses-title">What students practice in each course</h2>
        <div className="teachers-course-grid">
          {courseList.map((course) => {
            const questions = course.tests.reduce((s, x) => s + x.questions.length, 0);
            return (
              <article className={`teachers-course card accent-${course.accent}`} key={course.id}>
                <h3>{course.short}</h3>
                <p className="muted">{course.tagline}</p>
                <dl className="course-row-facts">
                  <div><dt>{questions}</dt><dd>questions</dd></div>
                  <div><dt>{course.tests.length}</dt><dd>full exams</dd></div>
                  <div><dt>{course.frqs.length}</dt><dd>FRQs</dd></div>
                </dl>
                <div className="teachers-course-actions">
                  <button className="ghost-btn" onClick={() => navigate(`/${course.id}/tests`)}>Preview {course.short}</button>
                  <CopyButton text={`${link}#/${course.id}`} label="Copy course link" className="link-btn" />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="teachers-share" aria-labelledby="teachers-share-title">
        <div className="teachers-share-copy">
          <h2 id="teachers-share-title">Send it to another AP CS teacher</h2>
          <p className="muted">A short note you can forward to a colleague or your district CS group. Edit it however you like.</p>
          <div className="button-row">
            <a className="primary-btn" href={mailto}>Open in my email</a>
            <CopyButton text={`${colleagueSubject}\n\n${colleagueBody}`} label="Copy the note" className="secondary-btn" />
          </div>
        </div>
        <div className="card teachers-email">
          <p className="teachers-email-subject"><span className="muted">Subject</span> {colleagueSubject}</p>
          <pre className="announce-text">{colleagueBody}</pre>
        </div>
      </section>

      <section className="teachers-feedback card" aria-labelledby="teachers-feedback-title">
        <div>
          <h2 id="teachers-feedback-title">Found a wrong answer or a missing topic?</h2>
          <p className="muted">Tell me what your students run into and I'll fix it.</p>
        </div>
        <a className="primary-btn" href={`mailto:${EMAIL}?subject=${encodeURIComponent("AP Study Path feedback")}`}>Send feedback</a>
      </section>
    </section>
  );
}
