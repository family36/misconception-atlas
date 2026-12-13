export const units = ['Fractions', 'Ratios & Percentages', 'Negative Numbers'] as const

export interface Concept {
  id: string
  unit: number
  name: string
  myth: string
  pattern: string
  strategy: string
}

function concept(id: string, unit: number, name: string, myth: string, pattern: string, strategy: string): Concept {
  return { id, unit, name, myth, pattern, strategy }
}

export const catalog = [
  concept('parts', 0, 'Unit fractions', 'A larger denominator makes a larger piece.', 'Choosing 1/8 over 1/3 of the same cake.', 'Keep the whole fixed. Cut it into more equal pieces and compare one piece.'),
  concept('sum', 0, 'Adding fractions', 'Add the tops and the bottoms separately.', 'Writing 1/5 + 1/5 as 2/10.', 'Name the unit first. Two fifths still count pieces of size one fifth.'),
  concept('product', 0, 'Scaling by fractions', 'Multiplication always makes a positive amount bigger.', 'Predicting that half of 8 exceeds 8.', 'Shade a fraction of a length. Compare the result with the starting length.'),
  concept('change', 1, 'Percent changes', 'Equal percentage increases and decreases cancel.', 'Expecting a 10% rise and 10% fall to restore the price.', 'Calculate the second change using the new price as the whole.'),
  concept('ratio', 1, 'Equivalent ratios', 'Adding the same amount to both parts preserves a ratio.', 'Scaling 2 : 3 to 4 : 5.', 'Build identical batches. Both amounts must have the same scale factor.'),
  concept('base', 1, 'Percent base', 'The final value is the base for percent growth.', 'Calling a rise from 80 to 100 a 20% gain.', 'Mark the starting amount as 100%. Divide the gain by that starting amount.'),
  concept('order', 2, 'Negative order', 'Greater distance from zero means a greater number.', 'Placing −9 above −2.', 'Mark both values on a number line. The greater value lies farther right.'),
  concept('add', 2, 'Adding negatives', 'Two negative signs always make a positive.', 'Treating −2 + (−3) as 5.', 'Start at the first value. Adding a negative moves left.'),
  concept('subtract', 2, 'Subtracting negatives', 'Subtraction always moves left.', 'Treating 1 − (−4) as −3.', 'Reverse the direction of the subtracted step. Removing a negative moves right.')
]

export interface Item {
  id: string
  concept: string
  prompt: string
  answers: string[]
  reasons: string[]
  answer: number
  reason: number
}

// Each row contains two baseline probes followed by one fresh transfer probe.
type Probe = [string, string, number, string, number]
const probes: Probe[][] = [
  [
    ['Which is greater, 1/4 or 1/6?', '1/4|1/6|They are equal|Cannot be determined', 0, 'A larger denominator means a larger fraction.|With equal wholes, fewer equal parts make each part bigger.|The numerators alone determine the size.', 1],
    ['Which is smaller, 1/3 or 1/8?', '1/3|They are equal|1/8|Cannot be determined', 2, 'More equal pieces of one whole means smaller pieces.|Only the numerator matters.|The smaller denominator gives the smaller piece.', 0],
    ['Identical pies serve 5 or 9 people equally. Who gets the bigger slice?', 'A person in the group of 9|Both get the same|A person in the group of 5', 2, 'Each person gets one slice, so sizes match.|Fewer shares of the same whole give more per person.|A larger denominator gives more per person.', 1]
  ],
  [
    ['What is 1/4 + 2/4?', '3/8|3/4|2/4|3/16', 1, 'Add both numerators and denominators.|Multiply the denominators and add the tops.|The pieces are already quarters, so count them together.', 2],
    ['What is 2/7 + 3/7?', '5/14|6/7|5/49|5/7', 3, 'Both amounts count sevenths, so keep that unit.|Both parts of each fraction must be added.|Joining pieces doubles the denominator.', 0],
    ['A walk covers 3/10 km and then 4/10 km. How far in total?', '7/10 km|7/20 km|12/10 km', 0, 'The two denominators combine to make twentieths.|Count both distances in tenths of a kilometre.|Add the tops and double the unit size.', 1]
  ],
  [
    ['How does 8 × 3/4 compare with 8?', 'Greater|Equal|Smaller', 2, 'Multiplication always increases the starting value.|Taking a positive fraction below one keeps only part of 8.|All products are at least as large as both factors.', 1],
    ['What is 1/2 × 14?', '7|28|14|21', 0, 'A multiplication must make 14 larger.|Multiplying by a fraction always adds part of the original.|One half of a positive quantity is one of two equal shares.', 2],
    ['A 20 cm image is scaled by 2/5. What is its new width?', '50 cm|8 cm|28 cm', 1, 'Keep two of five equal parts of the original width.|Scaling by multiplication must enlarge it.|A multiplier adds that fraction to the original.', 0]
  ],
  [
    ['A $100 price rises 20%, then falls 20%. What is the final price?', '$100|$96|$104|$80', 1, 'The same percentages cancel.|Both changes use the original price.|The cut uses the higher price, so more dollars come off.', 2],
    ['A $200 bike goes up 10%, then down 10%. What does it cost now?', '$198|$200|$202|$180', 0, 'Equal rates reverse each other.|The discount applies to the increased price.|Both changes are one tenth of the initial amount.', 1],
    ['A town of 400 grows by 25%, then shrinks by 25%. How many remain?', '400|425|375', 2, 'The loss is a quarter of the larger population.|Equal rates undo one another.|Each change is based on the starting population.', 0]
  ],
  [
    ['Paint uses 2 cups blue for 3 white. For 6 blue, how many white?', '7|8|9|6', 2, 'Multiply both amounts by the same factor.|Add the same number of cups to each color.|Keep the difference between the colors fixed.', 0],
    ['For every 4 pears there are 7 apples. With 8 pears, how many apples?', '11|14|12|15', 1, 'Add four to each count.|The difference stays fixed.|Each full batch has the same mix of fruit.', 2],
    ['A map uses 3 cm for 5 km. How far does 12 cm represent?', '14 km|20 km|17 km', 1, 'Keep the difference between the two numbers.|Increase both numbers by nine.|Scale both measurements by the same factor.', 2]
  ],
  [
    ['A score rises from 80 to 100. What is the percent increase?', '20%|25%|80%|125%', 1, 'Compare the gain with the original score.|Divide the gain by the final score.|The final score always represents 100% for growth.', 0],
    ['A club grows from 60 to 90 members. What is the percent increase?', '30%|33⅓%|150%|50%', 3, 'Use the new membership as the denominator.|Measure the gain relative to the starting membership.|The larger amount is always the base.', 1],
    ['A fare rises from $40 to $50. By what percentage did it rise?', '25%|20%|10%', 0, 'Divide the difference by the new fare.|Treat the final fare as the reference whole.|The old fare is the whole against which the rise is measured.', 2]
  ],
  [
    ['Which number is greater, −8 or −3?', '−8|They are equal|−3', 2, 'The number with the larger magnitude is greater.|The value farther right on the number line is greater.|Ignore the signs and compare the digits.', 1],
    ['Which is colder, −2°C or −7°C?', '−7°C|−2°C|Equally cold', 0, 'A larger absolute value always means warmer.|Compare just the digits, ignoring signs.|The lower temperature is farther left on the number line.', 2],
    ['Which elevation is higher, −12 m or −5 m?', '−12 m|−5 m|Same height', 1, 'Below zero, the point closer to zero is higher.|Greater depth means greater elevation.|Compare the distances alone and pick the larger.', 0]
  ],
  [
    ['What is −4 + (−3)?', '7|−7|−1|1', 1, 'Two minus signs always make a plus.|Adding two negatives follows the product sign rule.|Adding a negative moves left from the starting point.', 2],
    ['What is −6 + (−2)?', '8|−4|−8|4', 2, 'Both terms move in the negative direction.|Two negatives cancel in any operation.|The sum of two negatives must be positive.', 0],
    ['A balance of −$9 changes by −$4. What is the new balance?', '−$13|$13|−$5', 0, 'Two negative amounts become positive together.|A negative change takes the balance farther below zero.|Debts combine using the multiplication sign rule.', 1]
  ],
  [
    ['What is 3 − (−5)?', '−2|2|8|−8', 2, 'Subtraction always decreases a number.|Subtracting a negative adds its opposite.|Every subtraction is a move to the left.', 1],
    ['What is −7 − (−4)?', '−3|−11|3|11', 0, 'Removing a negative step moves right.|Subtraction must make the result smaller.|Move left by the size of the second number.', 0],
    ['A sensor reads −2°C. Subtract its error of −8°C. What is the corrected reading?', '−10°C|6°C|−6°C', 1, 'Subtracting always moves toward lower temperatures.|Move left by the magnitude of the error.|Subtracting a negative error adds its positive opposite.', 2]
  ]
]

function makeItem(index: number, slot: number): Item {
  const [prompt, answers, answer, reasons, reason] = probes[index][slot]
  const concept = catalog[index].id
  return { id: concept + slot, concept, prompt, answers: answers.split('|'), answer, reasons: reasons.split('|'), reason }
}

export const items = catalog.flatMap((_, i) => [makeItem(i, 0), makeItem(i, 1)])
export const transfers = catalog.map((_, i) => makeItem(i, 2))
