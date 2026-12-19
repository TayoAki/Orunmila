"use client";
import { useEffect } from "react";
export default function Site({ html, answers }) {
  useEffect(() => {
    const root = document.querySelector("#site");
    const menu = root.querySelector("header [data-slot=popover-trigger]");
    const pop = root.querySelector("nav").cloneNode(true);
    pop.style =
      "display:none;position:absolute;top:70px;right:0;background:white;padding:22px;border-radius:16px;box-shadow:0 6px 24px #0002;flex-direction:column;gap:16px";
    menu.parentElement.append(pop);
    menu.role = "button";
    menu.tabIndex = 0;
    menu.ariaLabel = "Menu";
    menu.onclick = () => {
      pop.style.display = pop.style.display === "none" ? "flex" : "none";
      menu.ariaExpanded = String(pop.style.display === "flex");
    };
    menu.onkeydown = (e) => {
      if (e.key === "Enter") menu.click();
    };
    pop.onclick = () => menu.click();
    root.querySelectorAll("button").forEach((b) => {
      if (b.textContent.includes("Google"))
        b.onclick = () => location.assign("/dashboard");
      if (b.textContent.includes("Read more"))
        b.onclick = () => {
          let q = b.previousElementSibling;
          q.style.display =
            q.style.display === "block" ? "-webkit-box" : "block";
          b.innerText = q.style.display === "block" ? "Read less" : "Read more";
        };
      if (b.getAttribute("aria-controls") === "testimonial-wall")
        b.onclick = () => {
          let w = document.querySelector("#testimonial-wall"),
            open = !w.style.maxHeight;
          w.style.maxHeight = open ? "none" : "";
          w.lastElementChild.hidden = open;
          b.ariaExpanded = String(open);
          b.innerText = open ? "Show fewer reviews" : "Show more reviews";
          if (!open) w.scrollIntoView();
        };
    });
    let list = [...root.querySelectorAll("[data-slot=accordion-trigger]")];
    list.forEach((b, i) => {
      let a = document.getElementById(b.getAttribute("aria-controls"));
      a.textContent = answers[i].split("\n").slice(1).join("\n");
      a.style = "padding-bottom:20px;white-space:pre-line;line-height:1.65";
      b.onclick = () => {
        let show = a.hidden;
        list.forEach((x) => {
          x.ariaExpanded = "false";
          x.dataset.state = "closed";
          document.getElementById(x.getAttribute("aria-controls")).hidden =
            true;
        });
        if (show) {
          a.hidden = false;
          b.ariaExpanded = "true";
          b.dataset.state = "open";
        }
      };
    });
    return () => pop.remove();
  }, []);
  return <div id="site" dangerouslySetInnerHTML={{ __html: html }} />;
}
