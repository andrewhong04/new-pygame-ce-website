"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { flushSync } from "react-dom"

import { cn } from "@/lib/utils"

interface ThemeTogglerProps extends React.ComponentPropsWithoutRef<"button"> {
    theme?: "light" | "dark"
    /** Called on toggle. Pair with `theme` for controlled usage. */
    onThemeChange?: (theme: "light" | "dark") => void
}

export const ThemeToggler = ({
    className, theme, onThemeChange, ...props
}: ThemeTogglerProps) => {
    const isControlled = theme !== undefined
    const [internalIsDark, setInternalIsDark] = useState(false)
    const isDark = isControlled ? theme === "dark" : internalIsDark
    const buttonRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        // console.log("start");
        if (isControlled) return

        const updateTheme = () => {
            setInternalIsDark(document.documentElement.classList.contains("dark"))
        }

        updateTheme()

        const observer = new MutationObserver(updateTheme)
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["class"],
        })

        return () => observer.disconnect()
    }, [isControlled])

    const toggleTheme = useCallback(() => {
        // console.log("toggled theme!");
        const button = buttonRef.current;
        if (!button) return

        const applyTheme = () => {
            const newTheme = !isDark
            // Always toggle the class synchronously so the View Transitions API
            // snapshots the new theme inside the startViewTransition callback.
            document.documentElement.classList.toggle("dark")
            if (isControlled) {
                onThemeChange?.(newTheme ? "dark" : "light")
            } else {
                setInternalIsDark(newTheme)
                localStorage.setItem("theme", newTheme ? "dark" : "light")
            }
        }

        applyTheme()

    }, [isDark, isControlled, onThemeChange])

    return (
        <button
            type="button"
            ref={buttonRef}
            onClick={toggleTheme}
            className={cn(className, "cursor-pointer")}
            {...props}
        >
            {isDark ? <Sun /> : <Moon />}
            <span className="sr-only">Toggle theme</span>
        </button>
    )
}