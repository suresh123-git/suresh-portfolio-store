import { Text } from '@react-three/drei'

export const FONT_BOLD = './fonts/baloo-2-latin-800-normal.woff'
export const FONT_SEMI = './fonts/baloo-2-latin-700-normal.woff'

// Flat 3D text in the site's display font.
export default function Label({ children, size = 0.2, color = '#2b1d16', weight = 'bold', ...props }) {
  return (
    <Text font={weight === 'bold' ? FONT_BOLD : FONT_SEMI} fontSize={size} color={color} anchorX="center" anchorY="middle" {...props}>
      {children}
    </Text>
  )
}
