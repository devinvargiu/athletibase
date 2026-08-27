import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { ClubBranding, getClubBranding, updateClubBranding } from "../api";
import SportsBaseballRoundedIcon from "@mui/icons-material/SportsBaseballRounded";
import SportsSoccerRoundedIcon from "@mui/icons-material/SportsSoccerRounded";
import SportsBasketballRoundedIcon from "@mui/icons-material/SportsBasketballRounded";
import SportsVolleyballRoundedIcon from "@mui/icons-material/SportsVolleyballRounded";
import DirectionsRunRoundedIcon from "@mui/icons-material/DirectionsRunRounded";
import PoolRoundedIcon from "@mui/icons-material/PoolRounded";
import SportsKabaddiRoundedIcon from "@mui/icons-material/SportsKabaddiRounded";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import { SxProps, Theme } from "@mui/material";

export interface SportPreset {
  id: string;
  name: string;
  emoji: string;
  icon: (sx?: SxProps<Theme>) => React.ReactElement;
}

export const SPORT_PRESETS: SportPreset[] = [
  { id: "baseball", name: "Baseball & Softball", emoji: "⚾", icon: (sx) => <SportsBaseballRoundedIcon sx={sx} /> },
  { id: "soccer", name: "Calcio / Calcetto", emoji: "⚽", icon: (sx) => <SportsSoccerRoundedIcon sx={sx} /> },
  { id: "basketball", name: "Basket / Pallacanestro", emoji: "🏀", icon: (sx) => <SportsBasketballRoundedIcon sx={sx} /> },
  { id: "volleyball", name: "Pallavolo / Volley", emoji: "🏐", icon: (sx) => <SportsVolleyballRoundedIcon sx={sx} /> },
  { id: "running", name: "Atletica & Running", emoji: "🏃", icon: (sx) => <DirectionsRunRoundedIcon sx={sx} /> },
  { id: "swimming", name: "Nuoto & Sport Acquatici", emoji: "🏊", icon: (sx) => <PoolRoundedIcon sx={sx} /> },
  { id: "martial_arts", name: "Arti Marziali & Combattimento", emoji: "🥋", icon: (sx) => <SportsKabaddiRoundedIcon sx={sx} /> },
  { id: "trophy", name: "Polisportiva / Generale (Trofeo)", emoji: "🏆", icon: (sx) => <EmojiEventsRoundedIcon sx={sx} /> },
  { id: "shield", name: "Accademia / Club (Scudetto)", emoji: "🛡️", icon: (sx) => <ShieldRoundedIcon sx={sx} /> },
];

export function getSportPreset(sportId?: string): SportPreset {
  const match = SPORT_PRESETS.find((s) => s.id.toLowerCase() === (sportId || "").toLowerCase());
  return match || SPORT_PRESETS[0];
}

const DEFAULT_BRANDING: ClubBranding = {
  app_name: "AthletiBase",
  club_name: "AthletiBase Sports",
  club_subtitle: "Club & Athlete Manager",
  club_sport: "trophy",
  club_primary_color: "#d90429",
  club_secondary_color: "#2b2d42",
  club_legal_name: "AthletiBase Sports A.S.D.",
  club_tax_code: "",
  club_federation_code: "",
  club_logo_url: "",
};

interface BrandingContextValue {
  branding: ClubBranding;
  loading: boolean;
  sportPreset: SportPreset;
  saveBranding: (data: Partial<ClubBranding>) => Promise<ClubBranding>;
  refreshBranding: () => Promise<void>;
  renderBrandIcon: (sx?: SxProps<Theme>) => React.ReactElement;
}

const BrandingContext = createContext<BrandingContextValue>({
  branding: DEFAULT_BRANDING,
  loading: false,
  sportPreset: SPORT_PRESETS[0],
  saveBranding: async () => DEFAULT_BRANDING,
  refreshBranding: async () => {},
  renderBrandIcon: () => <SportsBaseballRoundedIcon />,
});

export const useBranding = () => useContext(BrandingContext);

export function BrandingProvider({ children }: { children: ReactNode }) {
  const [branding, setBranding] = useState<ClubBranding>(DEFAULT_BRANDING);
  const [loading, setLoading] = useState(true);

  const refreshBranding = async () => {
    try {
      const data = await getClubBranding();
      if (data) {
        setBranding((prev) => ({ ...prev, ...data }));
      }
    } catch {
      // Keep defaults on network failure
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshBranding();
  }, []);

  const sportPreset = getSportPreset(branding.club_sport);

  // Synchronize browser favicon and default title prefix
  useEffect(() => {
    // 1. Update HTML document title
    document.title = `${branding.club_name} — ${branding.app_name}`;

    // 2. Generate and inject dynamic SVG Favicon based on sport and primary color
    const faviconEmoji = sportPreset.emoji || "🏆";
    const primaryColor = branding.club_primary_color || "#d90429";
    const svgFavicon = `data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><circle cx=%2250%22 cy=%2250%22 r=%2246%22 fill=%22${encodeURIComponent(primaryColor)}%22/><text y=%22.9em%22 x=%2250%%22 text-anchor=%22middle%22 font-size=%2258%22>${faviconEmoji}</text></svg>`;

    let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.getElementsByTagName("head")[0].appendChild(link);
    }
    link.href = branding.club_logo_url || svgFavicon;
  }, [branding, sportPreset]);

  const saveBranding = async (data: Partial<ClubBranding>) => {
    const updated = await updateClubBranding(data);
    setBranding(updated);
    return updated;
  };

  const renderBrandIcon = (sx?: SxProps<Theme>) => {
    if (branding.club_logo_url) {
      return (
        <img
          src={branding.club_logo_url}
          alt={branding.club_name}
          style={{ width: 28, height: 28, objectFit: "contain", borderRadius: 6 }}
        />
      );
    }
    return sportPreset.icon(sx);
  };

  return (
    <BrandingContext.Provider
      value={{
        branding,
        loading,
        sportPreset,
        saveBranding,
        refreshBranding,
        renderBrandIcon,
      }}
    >
      {children}
    </BrandingContext.Provider>
  );
}
