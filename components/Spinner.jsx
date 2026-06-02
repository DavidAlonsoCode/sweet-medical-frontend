import { Spinner as HeroSpinner } from "@heroui/react"

export default function Spinner({ size = 'md' }) {
    const sizeMap = { sm: 'sm', md: 'md', lg: 'lg' }
    return <HeroSpinner size={sizeMap[size] || 'md'} color="primary" />
}
