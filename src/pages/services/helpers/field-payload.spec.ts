import { describe, expect, it } from "vitest";
import { buildFieldPayload, encodeFieldForm, isAnswered, toSubmittedFields } from "./field-payload";
import { flattenMultipart } from "@/utils/multipart-encoder";
import type { FieldConfig } from "@/types/form-fields";

const fields: FieldConfig[] = [
    { name: "phone", label: "الهاتف", type: "phone" },
    { name: "count", label: "العدد", type: "number" },
    { name: "agree", label: "أتعهد", type: "checkbox" },
    { name: "place", label: "الموقع", type: "map" },
    { name: "langs", label: "اللغات", type: "multiselect", options: [{ value: "ar", label: "العربية" }] },
    { name: "proof", label: "المستند", type: "file", accept: ["pdf"] },
    { name: "template", label: "النموذج", type: "document", document: { url: "/t.txt", fileName: "t.txt" } },
    {
        name: "members",
        label: "الأفراد",
        type: "repeater",
        fields: [
            { name: "name", label: "الاسم", type: "text" },
            { name: "id_copy", label: "الهوية", type: "file", accept: ["pdf"] },
        ],
    },
];

const proof = new File(["%PDF"], "proof.pdf", { type: "application/pdf" });
const idCopy = new File(["%PDF"], "id.pdf", { type: "application/pdf" });
const values = {
    phone: "٠٧٧٠١٢٣٤٥٦٧",
    count: "٥",
    agree: true,
    place: { lat: 33.3, lng: 44.4, label: "بغداد" },
    langs: ["ar"],
    proof,
    template: null,
    members: [
        { name: "علي", id_copy: idCopy },
        { name: "زينب", id_copy: null },
    ],
};

describe("buildFieldPayload", () => {
    it("normalises values and keeps files in place", () => {
        const payload = buildFieldPayload(fields, values);
        expect(payload.phone).toBe("07701234567");
        expect(payload.count).toBe(5);
        expect(payload.agree).toBe(true);
        expect(payload.place).toEqual({ lat: 33.3, lng: 44.4 });
        expect(payload.proof).toBe(proof);
        expect(payload.template).toBeUndefined();
        expect(payload.members).toEqual([{ name: "علي", id_copy: idCopy }, { name: "زينب" }]);
    });
});

describe("encodeFieldForm", () => {
    it("writes repeater rows and files under bracket keys", () => {
        const entries = flattenMultipart(buildFieldPayload(fields, values));
        const keys = entries.map(([k]) => k);
        expect(keys).toEqual([
            "phone",
            "count",
            "agree",
            "place[lat]",
            "place[lng]",
            "langs[0]",
            "proof",
            "members[0][name]",
            "members[0][id_copy]",
            "members[1][name]",
        ]);
        expect(entries.find(([k]) => k === "members[0][id_copy]")?.[1]).toBe(idCopy);

        const form = encodeFieldForm(fields, values);
        expect((form.get("proof") as File).name).toBe("proof.pdf");
        expect(form.get("agree")).toBe("true");
    });
});

describe("read-back", () => {
    it("turns choices into labels and files into cards", () => {
        const out = toSubmittedFields(fields, values);
        expect(out.find((f) => f.name === "langs")?.value).toEqual(["العربية"]);
        expect(out.find((f) => f.name === "proof")?.value).toMatchObject({ name: "proof.pdf" });
        expect((out.find((f) => f.name === "members")?.value as unknown[]).length).toBe(2);
    });

    it("counts a repeater as answered only when its required cells are filled", () => {
        const rep = fields[7];
        expect(isAnswered(rep, [{ name: "", id_copy: null }])).toBe(true);
        expect(
            isAnswered(
                { ...rep, fields: [{ name: "name", label: "الاسم", type: "text", required: true }] } as FieldConfig,
                [{ name: "" }],
            ),
        ).toBe(false);
    });
});
