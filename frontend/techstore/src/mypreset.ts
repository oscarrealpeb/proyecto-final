// src/mypreset.ts
import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

const CleanTechPreset = definePreset(Aura, {
    semantic: {
        primary: {
            50: '{sky.50}',
            100: '{sky.100}',
            200: '{sky.200}',
            300: '{sky.300}',
            400: '{sky.400}',
            500: '{sky.500}',
            600: '{sky.600}',
            700: '{sky.700}',
            800: '{sky.800}',
            900: '{sky.900}',
            950: '{sky.950}'
        },

        colorScheme: {
            light: {
                surface: {
                    0: '#f3f4f6',
                    50: '{slate.100}',
                    100: '{slate.200}',
                    200: '{slate.300}',
                    300: '{slate.300}',
                    400: '{slate.400}',
                    500: '{slate.500}',
                    600: '{slate.600}',
                    700: '{slate.700}',
                    800: '{slate.800}',
                    900: '{slate.900}',
                    950: '{slate.950}'
                },

                semantic: {
                    highlight: {
                        background: '{primary.100}',
                        focusBackground: '{primary.200}',
                        color: '{primary.700}',
                        focusColor: '{primary.800}'
                    }
                },

                formField: {
                    hoverBorderColor: '{primary.400}',
                    activeBorderColor: '{primary.500}'
                }
            }
        },

        focusRing: {
            width: '2px',
            style: 'solid',
            color: '{primary.300}',
            offset: '2px'
        }
    },

    components: {
        card: {
            extend: {
                css: () => `
                    .p-card {
                        border-radius: 12px;
                        padding: 1.25rem;
                    }
                `
            }
        },

        // === ❤️ BOTONES PERSONALIZADOS (VALIDADO) ===
        button: {
            root: {
                borderRadius: '8px',
                paddingX: '1rem',
                paddingY: '.7rem',
                gap: '.5rem',

                label: {
                    fontWeight: '600'
                },

                primary: {
                    background: '{primary.500}',
                    hoverBackground: '{primary.600}',
                    activeBackground: '{primary.700}',

                    borderColor: '{primary.600}',
                    hoverBorderColor: '{primary.700}',
                    activeBorderColor: '{primary.800}',

                    color: 'white'
                },

                focusRing: {
                    width: '2px',
                    style: 'solid',
                    offset: '2px'
                }
            },

            outlined: {
                primary: {
                    color: '{primary.600}',
                    borderColor: '{primary.600}',
                    hoverBackground: '{primary.50}',
                    activeBackground: '{primary.100}'
                }
            }
        }
    }
});

export default CleanTechPreset;
