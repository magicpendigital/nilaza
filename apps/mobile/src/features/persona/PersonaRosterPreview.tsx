import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useFonts } from "expo-font";
import { EBGaramond_400Regular, EBGaramond_400Regular_Italic } from "@expo-google-fonts/eb-garamond";
import { HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold } from "@expo-google-fonts/hanken-grotesk";
import figureData from "../../../../../packages/content/data/personas-figures.json";
import bookData from "../../../../../packages/content/data/personas-books.json";
import archetypeData from "../../../../../packages/content/data/personas-archetypes.json";
import { ChatHub, type HubForYou, type HubGuide } from "../chat/ChatHub";
import { forYouItems, guideAccent, guideProfile, isHiddenGuide } from "../chat/guideRoster";
import { getPersonaVisual, personaPlaceholderArtTint } from "../../visualAssets";
import { GuideDetail } from "./GuideDetail";
import { ThemeProvider, useTheme } from "../../themeContext";
import type { Persona } from "../../types";

// Dev-only review page (/__preview/persona-roster): the roster v4 hub and detail pages on the real data, no account, no backend.
const personas = [...(figureData as Persona[]), ...(bookData as Persona[]), ...(archetypeData as Persona[])].filter((persona) => !isHiddenGuide(persona.id));

function Screen() {
  const { colors } = useTheme();
  const [language, setLanguage] = useState<"vi" | "en">("vi");
  const [openId, setOpenId] = useState<string | null>(typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("guide") : null);
  const locked = new Set(["figure-marcus-aurelius", "figure-sun-tzu", "book-i-ching"]);
  const nameOf = (persona: Persona) => ((language === "vi" ? persona.name.vi : persona.name.en) ?? "").replace(/\s+Guide$/i, "");
  const guides: HubGuide[] = personas.map((persona) => {
    const profile = guideProfile(persona.id, language);
    return {
      id: persona.id, name: nameOf(persona), tagline: profile?.tagline ?? "", thumbnail: getPersonaVisual(persona, "thumbnail"), cover: getPersonaVisual(persona, "cover"),
      comingSoon: false, premiumLocked: locked.has(persona.id), kind: persona.type === "book_inspired_guide" ? "book" : "guide",
      shelf: persona.type === "historical_figure" ? "masters" : persona.type === "book_inspired_guide" ? "books" : "nilaza",
      artTint: personaPlaceholderArtTint(persona), role: profile?.role, voice: profile?.voice, accent: guideAccent(persona.id), fitWhen: profile?.fitWhen, needTags: profile?.needTags
    };
  });
  const forYou: HubForYou[] = forYouItems({ lastPersonaId: "archetype-the-love-oracle", isAvailable: () => true }).map((item) => {
    const persona = personas.find((p) => p.id === item.personaId)!;
    return { key: item.personaId, name: nameOf(persona), thumbnail: getPersonaVisual(persona, "thumbnail"), line: `${language === "vi" ? item.line.vi : item.line.en}${item.continueChat ? (language === "vi" ? " · hôm qua" : " · yesterday") : ""}`, ai: true, onPress: () => setOpenId(item.personaId) };
  });
  const open = openId ? personas.find((persona) => persona.id === openId) : undefined;
  const profile = open ? guideProfile(open.id, language) : undefined;
  return (
    <View style={{ flex: 1, backgroundColor: colors.charcoal }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }}>
        <Pressable onPress={() => setLanguage(language === "vi" ? "en" : "vi")} style={{ alignSelf: "flex-end", padding: 8 }}><Text style={{ color: colors.gold }}>{language.toUpperCase()}</Text></Pressable>
        {open && profile ? (
          <GuideDetail language={language} name={nameOf(open)} profile={profile} cover={getPersonaVisual(open, "cover")} coverTint={personaPlaceholderArtTint(open)} locked={locked.has(open.id)}
            related={(profile.detail?.alsoFits.ids ?? []).flatMap((id) => { const o = personas.find((p) => p.id === id); const op = guideProfile(id, language); return o ? [{ id, name: nameOf(o), role: op?.role ?? "", voice: op?.voice ?? "", tagline: op?.tagline ?? "", accent: guideAccent(id), thumbnail: getPersonaVisual(o, "thumbnail"), onPress: () => setOpenId(id) }] : []; })}
            showCouncil={!!profile.detail?.alsoFits.council} onOpenCouncil={() => undefined} onBack={() => setOpenId(null)} onAsk={() => undefined} />
        ) : (
          <ChatHub language={language} forYou={forYou} councilThumbnails={personas.slice(0, 3).map((p) => getPersonaVisual(p, "thumbnail"))} guides={guides} showPlanLabels
            matches={(id, query) => nameOf(personas.find((p) => p.id === id)!).toLowerCase().includes(query.toLowerCase())} onOracle={() => undefined} onCouncil={() => undefined} onOpenGuide={setOpenId} />
        )}
      </ScrollView>
    </View>
  );
}

export default function PersonaRosterPreview() {
  const [loaded, error] = useFonts({ EBGaramond_400Regular, EBGaramond_400Regular_Italic, HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold });
  if (!loaded && !error) return <Text>Loading fonts…</Text>;
  return <ThemeProvider><Screen /></ThemeProvider>;
}
