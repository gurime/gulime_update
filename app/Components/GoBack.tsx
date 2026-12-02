'use client'
import { useRouter } from 'next/navigation'

export default function GoBack() {
const router = useRouter()

return (
<>
<button 
onClick={() => router.back( )}
className="text-sm font-medium text-[#315b48] hover:underline"
>
← Go Back
</button>
</>
)
}