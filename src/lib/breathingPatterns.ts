import type { BreathingPattern } from '@/types'

/**
 * Parses breathing patterns from ritual instructions
 * Supports common patterns like:
 * - "Inhale 4, hold 7, exhale 8" (4-7-8 breathing)
 * - "Inhale 4, hold 4, exhale 4, hold 4" (Box breathing)
 * - "Inhale 4, exhale 4" (Equal breathing)
 */
export function parseBreathingPattern(instructions: string): BreathingPattern | null {
  if (!instructions) return null

  const lowerInstructions = instructions.toLowerCase()

  // Pattern 1: 4-7-8 breathing: "inhale 4, hold 7, exhale 8" or "inhale for 4, hold for 7, exhale for 8"
  const pattern478 = /inhale\s+(?:for\s+)?(\d+).*?hold\s+(?:for\s+)?(\d+).*?exhale\s+(?:for\s+)?(\d+)/i
  const match478 = lowerInstructions.match(pattern478)
  if (match478) {
    const inhale = parseInt(match478[1])
    const hold = parseInt(match478[2])
    const exhale = parseInt(match478[3])
    
    // Check if it's 4-7-8 pattern (exhale is longer than inhale)
    if (exhale > inhale && hold > inhale) {
      return {
        inhale,
        hold,
        exhale
      }
    }
  }

  // Pattern 2: Box breathing: "inhale 4, hold 4, exhale 4, hold 4" or variations
  const boxPattern = /(?:inhale|breathe in)\s+(?:for\s+)?(\d+).*?(?:hold|pause)\s+(?:for\s+)?(\d+).*?(?:exhale|breathe out)\s+(?:for\s+)?(\d+).*?(?:hold|pause)\s+(?:for\s+)?(\d+)/i
  const matchBox = lowerInstructions.match(boxPattern)
  if (matchBox) {
    const inhale = parseInt(matchBox[1])
    const hold = parseInt(matchBox[2])
    const exhale = parseInt(matchBox[3])
    const holdExhale = parseInt(matchBox[4])
    
    // Check if all values are similar (box breathing characteristic)
    if (Math.abs(inhale - hold) <= 2 && Math.abs(hold - exhale) <= 2 && Math.abs(exhale - holdExhale) <= 2) {
      return {
        inhale,
        hold,
        exhale,
        holdExhale
      }
    }
  }

  // Pattern 3: Equal breathing: "inhale 4, exhale 4" or "breathe in 4, breathe out 4"
  const equalPattern = /(?:inhale|breathe in)\s+(?:for\s+)?(\d+).*?(?:exhale|breathe out)\s+(?:for\s+)?(\d+)/i
  const matchEqual = lowerInstructions.match(equalPattern)
  if (matchEqual) {
    const inhale = parseInt(matchEqual[1])
    const exhale = parseInt(matchEqual[2])
    
    // If inhale and exhale are similar, it's equal breathing
    if (Math.abs(inhale - exhale) <= 2) {
      return {
        inhale,
        exhale
      }
    }
  }

  // Pattern 4: Simple "inhale X, exhale Y" without "for"
  const simplePattern = /inhale\s+(\d+).*?exhale\s+(\d+)/i
  const matchSimple = lowerInstructions.match(simplePattern)
  if (matchSimple) {
    const inhale = parseInt(matchSimple[1])
    const exhale = parseInt(matchSimple[2])
    
    return {
      inhale,
      exhale
    }
  }

  // Pattern 5: Look for cycles mentioned: "repeat X times" or "X cycles"
  const cyclesMatch = lowerInstructions.match(/(?:repeat|do|cycles?)\s+(?:for\s+)?(\d+)/i)
  const cycles = cyclesMatch ? parseInt(cyclesMatch[1]) : undefined

  // If we found cycles but no pattern yet, try to extract basic pattern
  if (cycles && !match478 && !matchBox && !matchEqual && !matchSimple) {
    // Try to find any numbers that might be breathing counts
    const numbers = lowerInstructions.match(/\d+/g)
    if (numbers && numbers.length >= 2) {
      const first = parseInt(numbers[0])
      const second = parseInt(numbers[1])
      
      // Assume first is inhale, second might be exhale or hold
      if (first >= 2 && first <= 10 && second >= 2 && second <= 10) {
        return {
          inhale: first,
          exhale: second,
          cycles
        }
      }
    }
  }

  // Default fallback: Box breathing (4-4-4-4) if no pattern detected but instructions mention breathing
  if (lowerInstructions.includes('breath') || lowerInstructions.includes('inhale') || lowerInstructions.includes('exhale')) {
    return {
      inhale: 4,
      hold: 4,
      exhale: 4,
      holdExhale: 4
    }
  }

  return null
}

/**
 * Checks if a ritual is likely a breathing exercise
 */
export function isBreathingExercise(ritual: { category?: string; instructions?: string }): boolean {
  if (ritual.category === 'Breathing') {
    return true
  }

  if (!ritual.instructions) {
    return false
  }

  const lowerInstructions = ritual.instructions.toLowerCase()
  const breathingKeywords = ['breath', 'inhale', 'exhale', 'breathe', 'breathing']
  
  return breathingKeywords.some(keyword => lowerInstructions.includes(keyword))
}

/**
 * Calculates the total duration of one breathing cycle
 */
export function getBreathingCycleDuration(pattern: BreathingPattern): number {
  return pattern.inhale + (pattern.hold || 0) + pattern.exhale + (pattern.holdExhale || 0)
}

/**
 * Calculates how many cycles fit in a given duration
 */
export function getCyclesForDuration(pattern: BreathingPattern, durationSeconds: number): number {
  const cycleDuration = getBreathingCycleDuration(pattern)
  if (cycleDuration === 0) return 0
  return Math.floor(durationSeconds / cycleDuration)
}




