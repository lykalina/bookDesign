import { useState } from "react";
import { tabsData, checklistData } from "./checklist.ts";

export default function App() {
    const [activeTabs, setActiveTabs] = useState<string[]>(['fantasy']);

    const toggleTab = (id: string) => {
        setActiveTabs((prev) =>
            prev.includes(id)
                ? prev.filter((t) => t !== id)
                : [...prev, id]
        );
    };

    const activeTabsData = checklistData.filter((book) =>
        activeTabs.includes(book.id)
    );

    const mergedDescription = Array.from(
        new Set(activeTabsData.map((b) => b.description).filter(Boolean))
    ).join(" ");

    type MergedSolution = {
        id: string;
        name: string;
        examples: { id: string; text: string; img: string }[];
    };

    type MergedGroup = {
        id: string;
        solutions: MergedSolution[];
    };

    const mergedGroups: MergedGroup[] = [];

    for (const book of activeTabsData) {
        for (const group of book.groups) {
            let existingGroup = mergedGroups.find((g) => g.id === group.id);
            if (!existingGroup) {
                existingGroup = { id: group.id, solutions: [] };
                mergedGroups.push(existingGroup);
            }

            for (const sol of group.solutions) {
                const existingSolution = existingGroup.solutions.find(
                    (s) => s.name === sol.name
                );

                if (existingSolution) {
                    for (const ex of sol.examples) {
                        const isDuplicate = existingSolution.examples.some(
                            (e) => e.text === ex.text
                        );
                        if (!isDuplicate) {
                            existingSolution.examples.push(ex);
                        }
                    }
                } else {
                    existingGroup.solutions.push({
                        id: sol.id,
                        name: sol.name,
                        examples: [...sol.examples],
                    });
                }
            }
        }
    }

    const activeTabsForColor = tabsData.filter((tab) =>
        activeTabs.includes(tab.id)
    );

    const mainBackground =
        activeTabsForColor.length === 0
            ? "#B9B5AC"
            : activeTabsForColor.length === 1
                ? activeTabsForColor[0].color
                : `linear-gradient(90deg, ${activeTabsForColor
                    .map((t) => t.color)
                    .join(", ")})`;

    const groupTitles: Record<
        string,
        { title: string; description: string }
    > = {
        base: {
            title: "Базовые решения",
            description:
                "Универсальные элементы интерфейса, формирующие визуальную основу цифрового произведения.",
        },
        genre: {
            title: "Жанровые решения",
            description:
                "Элементы, отражающие особенности жанра и характерные приёмы построения повествования",
        },
        extra: {
            title: "Дополнительные решения",
            description:
                "Нестандартные элементы цифровой среды, расширяющие способы представления информации и взаимодействия читателя с произведением",
        },
    };

    return (
        <div className="bg-[#F6F3ED] font-text text-[#282621] text-[20px] min-h-screen flex flex-col">
            <header className="pt-[20px] pl-[20px] pr-[20px] pb-[40px]">
                <p className="text-right mb-[40px]">2026</p>
                <h1 className="font-title text-[40px] mb-[20px]">
                    Чек-лист интерфейсных решений
                </h1>
                <p>
                    Путеводитель по оформлению цифровых литературных
                    произведений
                </p>
                <hr className="border-t border-[#282621] mt-[20px] mb-[20px]" />

                <div className="grid grid-cols-2 md:flex md:gap-[20px] gap-[10px] text-[#F6F3ED]">
                    {tabsData.map((tab) => {
                        const isActive = activeTabs.includes(tab.id);
                        return (
                            <button
                                key={tab.id}
                                onClick={() => toggleTab(tab.id)}
                                style={{
                                    backgroundColor: isActive
                                        ? tab.color
                                        : "#B9B5AC",
                                }}
                                className="md:px-[68px] md:py-[23px] text-center px-[15px] py-[10px] rounded-[12px] transition-colors cursor-pointer"
                            >
                                {tab.title}
                            </button>
                        );
                    })}
                </div>
            </header>

            <main
                style={{ background: mainBackground }}
                className="rounded-t-xl p-[20px] text-[#F6F3ED] flex flex-col gap-[20px] font-text flex-1"
            >
                {activeTabsForColor.length === 0 ? (
                    <p>Выберите хотя бы одну категорию</p>
                ) : (
                    <>
                        <p>
                            {activeTabsForColor
                                .map((t) => t.title)
                                .join(", ")}
                        </p>

                        <h1 className="font-title text-[40px]">
                            {activeTabsForColor
                                .map((t) => t.subtitle)
                                .join(" + ")}
                        </h1>

                        <p>Интерфейсные решения для {mergedDescription}</p>

                        <p className="text-[#282621]">
                            {mergedGroups.length} категории интерфейсных
                            решений
                        </p>

                        {mergedGroups.map((group, index) => {
                            const meta = groupTitles[group.id];
                            const groupNumber = String(index + 1).padStart(2, "0");

                            return (
                                <section
                                    key={group.id}
                                    className="bg-[#F6F3ED] rounded-[12px] p-[20px] text-[#282621]"
                                >
                                    <div className="font-title text-[40px] leading-[1.1] mb-[20px]">
                                        {groupNumber} / {meta?.title ?? group.id}
                                    </div>

                                    {meta?.description && (
                                        <p className="mt-[8px] text-[#696355]">
                                            {meta.description}
                                        </p>
                                    )}

                                    {group.solutions.map((sol, solIndex) => {
                                        const solutionNumber = `${groupNumber}.${solIndex + 1}`;
                                        return (
                                            <div
                                                key={`${group.id}-${sol.name}`}
                                                className="mt-[44px]"
                                            >
                                                <h3 className="text-[26px] font-title">
                                                    {solutionNumber} {sol.name}
                                                </h3>

                                                <ul className="mt-[8px]">
                                                    {sol.examples.map((ex) => (
                                                        <li key={ex.text}>
                                                            — {ex.text}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        );
                                    })}
                                </section>
                            );
                        })}
                    </>
                )}
            </main>
        </div>
    );
}
