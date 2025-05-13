import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const PlayIcon: React.FC<SvgProps> = ({ className }) => (
    <Svg className={className} fill="none" height="28" viewBox="0 0 28 28" width="28">
        <path d="M4.66675 14V9.84662C4.66675 4.68996 8.31842 2.57829 12.7867 5.15663L16.3917 7.23329L19.9967 9.30996C24.4651 11.8883 24.4651 16.1116 19.9967 18.69L16.3917 20.7666L12.7867 22.8433C8.31842 25.4216 4.66675 23.31 4.66675 18.1533V14Z" id="Vector" stroke="inherit" strokeLinecap="round" strokeLinejoin="round" strokeMiterlimit="10" strokeWidth="1.5" />
    </Svg>
);
