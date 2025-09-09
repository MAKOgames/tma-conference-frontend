import * as React from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function Card({ className, ...props }: React.ComponentProps<typeof Card>) {
  return (
    <Card className={className}>
      {props.children}
    </Card>
  )
}

export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle }
