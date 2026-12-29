// src/components/Layout/Navbar/NavbarComponents.tsx

import React, { useMemo, useCallback } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { getAlternateLinks } from '../../../config/routes';
import { safeRedirect, sanitizePath } from '../../../utils/sanitize';

// ============================================================================
// TYPES
// ============================================================================

export interface MenuItemData {
    ID: number;
    safeUrl: string;
    safeTitle: string;
    visuals: { icon: React.JSX.Element; color: string; bg: string };
    target?: string;
    [key: string]: unknown;
}

export interface MenuItemProps {
    item: MenuItemData;
    isMobile: boolean;
    onNavigate: () => void;
    onPrefetch?: (url: string) => void;
}

// ============================================================================
// COMPONENTS
// ============================================================================

export interface LanguageSelectorProps {
    /** 'onDark' for standalone pages with a fixed dark background (e.g. /links),
     * where the global theme text color would be dark-on-dark. */
    variant?: 'default' | 'onDark';
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = React.memo(({ variant = 'default' }) => {
    const { i18n } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    const currentLang = useMemo(
        () => (i18n.language?.startsWith('pt') ? 'pt' : 'en'),
        [i18n.language]
    );

    const changeLanguage = useCallback(
        (newLang: 'pt' | 'en') => {
            if (newLang === currentLang) return;
            const alternates = getAlternateLinks(location.pathname, currentLang);
            const targetPath = alternates[newLang] || (newLang === 'pt' ? '/pt/' : '/');
            const finalPath = safeRedirect(sanitizePath(targetPath) + (location.search || '') + (location.hash || ''), '/');
            navigate(finalPath);
        },
        [currentLang, location, navigate]
    );

    const onDark = variant === 'onDark';
    const activeClass = onDark ? 'text-[#f5b942]' : 'text-primary';
    const inactiveClass = onDark ? 'text-white/75 hover:text-white' : 'text-text/75 hover:text-text';

    return (
        <div className={`flex items-center gap-2 border-r pr-4 mr-2 ${onDark ? 'border-white/20' : 'border-border/20'}`}>
            <button onClick={() => changeLanguage('pt')} className={`text-sm font-bold transition-colors ${currentLang === 'pt' ? activeClass : inactiveClass}`}>PT</button>
            <span className={onDark ? 'text-white/30' : 'text-text/20'}>|</span>
            <button onClick={() => changeLanguage('en')} className={`text-sm font-bold transition-colors ${currentLang === 'en' ? activeClass : inactiveClass}`}>EN</button>
        </div>
    );
});

export const MenuItem: React.FC<MenuItemProps> = React.memo(({ item, isMobile, onNavigate, onPrefetch }) => {
    const { t } = useTranslation();
    const { safeUrl, safeTitle, visuals, target } = item;
    const isExternal = safeUrl.startsWith('http');
    const isBlank = target === '_blank';

    const handleMouseEnter = () => {
        if (!isExternal && onPrefetch) {
            onPrefetch(safeUrl);
        }
    };

    const commonClass = isMobile
        ? `group flex items-center justify-between p-4 rounded-xl transition-all duration-300 border border-transparent`
        : `relative group nav-link py-2 text-text/80 hover:text-text transition-colors`;

    const activeMobileClass = 'bg-primary/10 border-border/5';

    if (isExternal) {
        return (
            <a
                href={safeUrl}
                target={target || '_self'}
                rel={isBlank ? 'noopener noreferrer' : undefined}
                aria-label={isBlank ? `${safeTitle} (${t('common.opens_in_new_tab')})` : safeTitle}
                className={commonClass}
                onClick={onNavigate}
            >
                <div className="flex items-center gap-3">
                    {isMobile && <div className="p-2 rounded-lg bg-text/5 text-text/50 group-hover:text-text">{visuals.icon}</div>}
                    <span className={isMobile ? 'text-base font-medium' : ''}>{safeTitle}</span>
                </div>
                {isMobile && <ChevronRight size={16} className="text-text/20" />}
            </a>
        );
    }

    return (
        <NavLink
            to={safeUrl}
            end
            onClick={onNavigate}
            onMouseEnter={handleMouseEnter}
            className={({ isActive }) => `${commonClass} ${isMobile && isActive ? activeMobileClass : ''} ${!isMobile && isActive ? 'text-primary font-medium' : ''}`}
        >
            {({ isActive }) => (
                <>
                    <div className="flex items-center gap-3">
                        {isMobile && (
                            <div className={`p-2 rounded-lg ${isActive ? visuals.color + ' bg-background/20' : 'text-text/50 bg-text/5 group-hover:text-text'}`}>
                                {visuals.icon}
                            </div>
                        )}
                        <span className={isMobile ? 'text-base font-medium' : ''}>{safeTitle}</span>
                    </div>
                    {!isMobile && (
                        <span className={`absolute -bottom-0.5 left-0 h-[2px] bg-primary transition-all duration-300 ease-out ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}`} />
                    )}
                    {isMobile && <ChevronRight size={16} className={`transition-transform ${isActive ? 'text-primary translate-x-1' : 'text-text/20'}`} />}
                </>
            )}
        </NavLink>
    );
});

LanguageSelector.displayName = 'LanguageSelector';
MenuItem.displayName = 'MenuItem';
