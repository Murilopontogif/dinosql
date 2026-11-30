"use client";

import React from "react";
import { DinoCode } from "@/types/dino.types";

interface DinoAvatarSvgProps {
  codigo: DinoCode;
  size?: number;
  className?: string;
}

/**
 * Ilustrações vetoriais amigáveis e expressivas inspiradas em "Em Busca do Vale Encantado"
 * para cada um dos 5 dinossauros do DinoSQL.
 */
export function DinoAvatarSvg({
  codigo,
  size = 44,
  className = "",
}: DinoAvatarSvgProps) {
  switch (codigo) {
    case "TRIC":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-label="Triceratops"
        >
          {/* Gola / Escudo Ósseo Laranja Quente */}
          <circle cx="34" cy="30" r="22" fill="#F97316" stroke="#7C2D12" strokeWidth="3" />
          <circle cx="20" cy="16" r="4" fill="#FDBA74" stroke="#7C2D12" strokeWidth="2" />
          <circle cx="34" cy="10" r="4" fill="#FDBA74" stroke="#7C2D12" strokeWidth="2" />
          <circle cx="48" cy="16" r="4" fill="#FDBA74" stroke="#7C2D12" strokeWidth="2" />
          {/* Cabeça */}
          <ellipse cx="30" cy="37" rx="17" ry="14" fill="#FB923C" stroke="#7C2D12" strokeWidth="3" />
          {/* 3 Chifres */}
          <path d="M22 25L14 13L27 22Z" fill="#FEF3C7" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M36 25L43 13L31 22Z" fill="#FEF3C7" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M15 36L8 29L18 33Z" fill="#FEF3C7" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Olhos expressivos */}
          <ellipse cx="26" cy="34" rx="4.5" ry="5.5" fill="#FFFFFF" stroke="#7C2D12" strokeWidth="2" />
          <circle cx="25" cy="34" r="2.5" fill="#1E293B" />
          <circle cx="24" cy="32.5" r="1" fill="#FFFFFF" />
          {/* Sorriso amigável */}
          <path d="M18 43C22 47 29 47 33 43" stroke="#7C2D12" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="33" cy="39" r="3" fill="#FCA5A5" opacity="0.65" />
        </svg>
      );

    case "SPIN":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-label="Spinossauro"
        >
          {/* Vela Dorsal Icônica */}
          <path
            d="M24 34C24 14 36 8 48 16C54 21 55 34 48 44Z"
            fill="#059669"
            stroke="#064E3B"
            strokeWidth="3"
          />
          <path d="M33 14V34M41 14V38M48 20V40" stroke="#6EE7B7" strokeWidth="2.5" strokeLinecap="round" />
          {/* Pescoço e Focinho Longo */}
          <path
            d="M44 48C44 36 38 28 28 28H12C9 28 8 33 11 36L24 39L13 43C11 45 14 48 19 48H44Z"
            fill="#34D399"
            stroke="#064E3B"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Dentinhos simpáticos */}
          <path d="M15 36L17 39L19 36M21 37L23 40L25 37" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          {/* Olho */}
          <circle cx="29" cy="32" r="4.5" fill="#FFFFFF" stroke="#064E3B" strokeWidth="2" />
          <circle cx="28" cy="32" r="2.3" fill="#1E293B" />
          <circle cx="27.2" cy="31" r="0.9" fill="#FFFFFF" />
        </svg>
      );

    case "PTER":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-label="Pterodátilo"
        >
          {/* Asas abertas estilo Petrie */}
          <path
            d="M6 28C14 18 23 22 28 32L18 44C13 39 8 36 6 28Z"
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M58 28C50 18 41 22 36 32L46 44C51 39 56 36 58 28Z"
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Crista e Cabeça */}
          <path
            d="M32 14L48 9L38 24Z"
            fill="#D97706"
            stroke="#78350F"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="28" r="11" fill="#FBBF24" stroke="#78350F" strokeWidth="3" />
          {/* Bico sorridente */}
          <path
            d="M28 30L10 34L29 37Z"
            fill="#FDE68A"
            stroke="#78350F"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Olhos grandes */}
          <circle cx="31" cy="25" r="4.5" fill="#FFFFFF" stroke="#78350F" strokeWidth="2" />
          <circle cx="30" cy="25" r="2.3" fill="#1E293B" />
          <circle cx="29.2" cy="24" r="0.9" fill="#FFFFFF" />
        </svg>
      );

    case "MOSA":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-label="Mosassauro"
        >
          {/* Ondinha do mar */}
          <path
            d="M8 50C16 46 24 54 32 50C40 46 48 54 56 50"
            stroke="#38BDF8"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Corpo Marinho e Nadadeira */}
          <path
            d="M48 44C52 34 46 20 32 20H12C9 20 8 26 12 29L25 32L14 37C12 39 16 43 22 43H48Z"
            fill="#0EA5E9"
            stroke="#0C4A6E"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M34 39L43 52L46 41Z"
            fill="#0284C7"
            stroke="#0C4A6E"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Barriga clara */}
          <path d="M23 41H44" stroke="#BAE6FD" strokeWidth="3" strokeLinecap="round" />
          {/* Olho brilhante */}
          <circle cx="29" cy="26" r="4.5" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="2" />
          <circle cx="28" cy="26" r="2.3" fill="#0F172A" />
          <circle cx="27.2" cy="25" r="1" fill="#FFFFFF" />
        </svg>
      );

    case "BRON":
    default:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-label="Brontossauro"
        >
          {/* Pescoço Longo e Corpo estilo Littlefoot */}
          <path
            d="M24 54C24 42 26 26 26 18C26 12 32 10 36 14C39 17 37 32 39 38C47 38 54 43 54 51H24Z"
            fill="#84CC16"
            stroke="#365314"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Cabeça arredondada fofa */}
          <ellipse cx="26" cy="18" rx="13" ry="10" fill="#A3E635" stroke="#365314" strokeWidth="3" />
          {/* Olho meigo */}
          <ellipse cx="25" cy="16" rx="4.2" ry="5" fill="#FFFFFF" stroke="#365314" strokeWidth="2" />
          <circle cx="24" cy="16" r="2.3" fill="#1E293B" />
          <circle cx="23.2" cy="14.8" r="1" fill="#FFFFFF" />
          {/* Sorriso */}
          <path d="M16 21C19 24.5 25 24.5 28 21.5" stroke="#365314" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="29" cy="20" r="2.5" fill="#FCA5A5" opacity="0.65" />
          {/* Manchinhas nas costas */}
          <circle cx="44" cy="43" r="3" fill="#4D7C0F" />
          <circle cx="50" cy="46" r="2" fill="#4D7C0F" />
        </svg>
      );
  }
}
