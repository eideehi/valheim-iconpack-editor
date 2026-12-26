import i18next from "i18next";

function loadJapaneseFont(language: string): void {
  if (language !== "ja") return;
  i18next.off("languageChanged", loadJapaneseFont);
  const link = document.createElement("link");
  link.href =
    "https://fonts.googleapis.com/css?family=Noto+Sans+JP:ital,wght@0,400;0,700;1,400;1,700&display=swap";
  link.rel = "stylesheet";
  document.head.appendChild(link);
}

i18next.on("languageChanged", loadJapaneseFont);
