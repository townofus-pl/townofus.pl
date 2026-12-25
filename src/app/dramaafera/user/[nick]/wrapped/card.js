export function asset(key) {
    return "/wrapped-assets/" + encodeURIComponent(key) + ".webp";
}
function avatar(name) {
    const img = new Image();
    img.src = asset("p" + name);
    return img;
}
export function drawStars(canvas) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let seed = 144;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 16500; i++) {
        const x = random() * 900,
            y =
                i < 15000
                    ? 1050 -
                      x * 0.74 +
                      (random() + random() + random() - 1.5) * 360
                    : random() * 1600;
        ctx.fillStyle =
            i < 15000
                ? "rgba(152,134,255,.046)"
                : "rgba(220,237,255," + random() * 0.85 + ")";
        ctx.beginPath();
        ctx.arc(
            x,
            y,
            i < 15000 ? random() * 4 : random() ** 4 * 2.7 + 0.45,
            0,
            Math.PI * 2,
        );
        ctx.fill();
    }
}
export function seasonCard(story, background, expanded = false) {
    const card = story.slides.at(-1),
        pic = avatar(story.name);
    const highlights = expanded
        ? [
              "Najczęstsza rola",
              "Najlepsza rola",
              "Najgorsza rola",
              "Najczęstsza ofiara",
              "Najczęstszy oprawca",
          ].map((label) => {
              const slide = story.slides.find((s) => s.label === label);
              const src = slide?.role
                  ? asset("r" + slide.role)
                  : slide?.image
                    ? asset("p" + slide.image)
                    : null;
              const icon = src ? new Image() : null;
              if (icon) icon.src = src;
              return {
                  label,
                  value: slide?.value ?? "—",
                  icon,
                  person: !!slide?.image,
              };
          })
        : [];
    const canvas = document.createElement("canvas");
    canvas.width = expanded ? 2020 : 1440;
    canvas.height = 1100;
    canvas.className = "season-card";
    canvas.setAttribute("role", "img");
    canvas.ariaLabel = [
        story.name,
        story.personality,
        ...card.rows.map((row) => row.join(" ")),
    ].join(", ");
    const c = canvas.getContext("2d"),
        g = c.createLinearGradient(0, 0, canvas.width, 1100);
    g.addColorStop(0, "#192e70");
    g.addColorStop(0.55, "#0c173e");
    g.addColorStop(1, "#302057");
    c.fillStyle = g;
    c.fillRect(0, 0, canvas.width, 1100);
    c.drawImage(background, 0, 0, canvas.width, 1100);
    const Brook =
        getComputedStyle(document.body)
            .getPropertyValue("--font-brook")
            .trim() || "system-ui";
    const gold = "#ffdc91",
        cream = "#fff9e9",
        ice = "#c9d8ff";
    function text(
        t,
        x,
        y,
        size,
        color = cream,
        max = 440,
        align = "center",
        font = "system-ui",
    ) {
        c.textAlign = align;
        c.fillStyle = color;
        c.font = (font === Brook ? "" : "700 ") + size + "px " + font;
        c.fillText(t, x, y, max);
    }
    function ring(r, color, width) {
        c.strokeStyle = color;
        c.lineWidth = width;
        c.beginPath();
        c.arc(277, 425, r, 0, Math.PI * 2);
        c.stroke();
    }
    function paint() {
        text("DRAMAAFERA WRAPPED", 55, 112, 86, cream, 860, "left", Brook);
        text("✦  SEZON " + 4, canvas.width - 58, 101, 49, gold, 410, "right");
        c.fillStyle = "#a5bdff66";
        c.fillRect(54, 150, canvas.width - 108, 3);
        ring(206, "#a5bdff77", 3);
        ring(185, gold, 9);
        c.save();
        c.beginPath();
        c.arc(277, 425, 176, 0, Math.PI * 2);
        c.clip();
        c.fillStyle = "#102052";
        c.fillRect(90, 240, 380, 370);
        if (pic.naturalWidth) c.drawImage(pic, 101, 249, 352, 352);
        else text(story.name[0], 277, 478, 140);
        c.restore();
        text(story.name, 277, 754, 112, cream, 478, "center", Brook);
        text(card.symbol, 277, 890, 96);
        const words = story.personality.split(" ");
        const lines =
            story.personality.length > 14 && words.length > 1
                ? [words.shift(), words.join(" ")]
                : [story.personality];
        lines.forEach((v, i) =>
            text(
                v,
                277,
                lines.length === 1 ? 992 : 960 + i * 63,
                64,
                gold,
                472,
                "center",
                Brook,
            ),
        );
        card.rows.forEach(([label, value], i) => {
            const x = 550 + (i % 2) * 428,
                y = 188 + Math.floor(i / 2) * 177;
            c.fillStyle = i < 2 ? "#415bbc99" : "#778fff24";
            c.beginPath();
            c.roundRect(x, y, 408, 157, 24);
            c.fill();
            text(label, x + 204, y + 53, 40, ice, 380);
            text(value, x + 204, y + 129, 72, i < 2 ? gold : cream, 380);
        });
        highlights.forEach(({ label, value, icon, person }, i) => {
            const y = 188 + i * 177;
            c.fillStyle = "#9789ff30";
            c.beginPath();
            c.roundRect(1406, y, 560, 157, 24);
            c.fill();
            if (icon?.naturalWidth) {
                c.save();
                if (person) {
                    c.beginPath();
                    c.arc(1482, y + 79, 54, 0, Math.PI * 2);
                    c.clip();
                }
                c.drawImage(icon, 1428, y + 25, 108, 108);
                c.restore();
            }
            text(label, 1556, y + 58, 36, ice, 388, "left");
            text(value, 1556, y + 123, 51, cream, 388, "left");
        });
    }
    canvas.ready = Promise.all([
        pic.decode().catch(() => {}),
        document.fonts.load("86px " + Brook.split(",")[0]).catch(() => {}),
        ...highlights.map((h) => h.icon?.decode().catch(() => {})),
    ]).then(paint);
    return canvas;
}
export async function exportCard(current, background, share) {
    const canvas = seasonCard(current, background, true);
    await canvas.ready;
    if (!share) {
        const a = document.createElement("a");
        a.download = "Wrapped-" + current.name + ".png";
        a.href = canvas.toDataURL();
        a.click();
        return;
    }
    const story = current;
    try {
        const png = await new Promise((resolve) => canvas.toBlob(resolve));
        if (!png) throw Error();
        const files = [
            new File([png], "Wrapped-" + story.name + ".png", {
                type: "image/png",
            }),
        ];
        if (navigator.canShare?.({ files })) {
            await navigator.share({ files, title: "Dramaafera Wrapped" });
        } else {
            await navigator.clipboard.write([
                new ClipboardItem({ "image/png": png }),
            ]);
            alert("Karta skopiowana! Wklej ją na Discordzie (Ctrl+V lub ⌘V).");
        }
    } catch (error) {
        if (error.name !== "AbortError")
            alert(
                "Użyj „Zapisz ↓” i przeciągnij pobraną kartę do rozmowy na Discordzie.",
            );
    }
}
