export const FONT_FAMILY = {
  regular: 'Fredoka_400Regular',
  medium: 'Fredoka_500Medium',
  semiBold: 'Fredoka_600SemiBold',
  bold: 'Fredoka_700Bold',
} as const;

export const TYPOGRAPHY = {
  title: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 30,
    lineHeight: 36,
  },
  heading: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 20,
    lineHeight: 26,
  },
  cardTitle: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 16,
    lineHeight: 22,
  },
  body: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 15,
    lineHeight: 21,
  },
  bodyMedium: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 14,
    lineHeight: 20,
  },
  caption: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  button: {
    fontFamily: FONT_FAMILY.semiBold,
    fontSize: 16,
    lineHeight: 22,
  },
} as const;
