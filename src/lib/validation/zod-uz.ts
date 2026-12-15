import { z } from "zod";

/** Zod xato xabarlarini o'zbekchaga o'tkazadi (klient va serverda bir xil). */
z.config({
  customError: (issue) => {
    switch (issue.code) {
      case "invalid_type":
        if (issue.input === undefined || issue.input === null) return "Bu maydon to'ldirilishi shart";
        return `Noto'g'ri tur: ${issue.expected} kutilgan`;
      case "too_small":
        if (issue.origin === "string") return issue.minimum === 1 ? "Bu maydon to'ldirilishi shart" : `Kamida ${issue.minimum} ta belgi bo'lsin`;
        if (issue.origin === "array") return `Kamida ${issue.minimum} ta element bo'lsin`;
        return `Qiymat kamida ${issue.minimum} bo'lsin`;
      case "too_big":
        if (issue.origin === "string") return `Ko'pi bilan ${issue.maximum} ta belgi bo'lsin`;
        if (issue.origin === "array") return `Ko'pi bilan ${issue.maximum} ta element bo'lsin`;
        return `Qiymat ko'pi bilan ${issue.maximum} bo'lsin`;
      case "invalid_value":
        return `Ruxsat etilgan qiymatlar: ${issue.values.map(String).join(", ")}`;
      case "invalid_format":
        if (issue.format === "url") return "To'g'ri havola (URL) kiriting";
        return "Noto'g'ri format";
      case "unrecognized_keys":
        return `Noma'lum maydonlar: ${issue.keys.join(", ")}`;
      default:
        return undefined;
    }
  },
});

export { z };
