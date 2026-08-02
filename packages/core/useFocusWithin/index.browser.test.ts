import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { nextTick } from 'vue'
import { useFocusWithin } from './index'

describe('useFocusWithin', () => {
  let parent: HTMLDivElement
  let child: HTMLDivElement
  let input: HTMLInputElement
  let outside: HTMLInputElement

  beforeEach(() => {
    parent = document.createElement('div')
    child = document.createElement('div')
    input = document.createElement('input')

    child.appendChild(input)
    parent.appendChild(child)
    document.body.appendChild(parent)

    outside = document.createElement('input')
    document.body.appendChild(outside)
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('should be falsy after the focused descendant is removed', async () => {
    const { focused } = useFocusWithin(parent)

    await userEvent.click(input)
    expect(focused.value).toBe(true)

    input.remove()
    await nextTick()

    expect(focused.value).toBe(false)
  })

  it('should be falsy after an ancestor of the focused descendant is removed', async () => {
    const { focused } = useFocusWithin(parent)

    await userEvent.click(input)
    expect(focused.value).toBe(true)

    child.remove()
    await nextTick()

    expect(focused.value).toBe(false)
  })

  it('should stay truthy when a removal keeps the focus inside the target', async () => {
    const sibling = document.createElement('input')
    parent.appendChild(sibling)

    const { focused } = useFocusWithin(parent)

    await userEvent.click(input)
    expect(focused.value).toBe(true)

    sibling.remove()
    await nextTick()

    expect(focused.value).toBe(true)
  })

  it('should track focus moving outside after a removal', async () => {
    const { focused } = useFocusWithin(parent)

    await userEvent.click(input)
    expect(focused.value).toBe(true)

    input.remove()
    await nextTick()

    await userEvent.click(outside)
    expect(focused.value).toBe(false)

    const restored = document.createElement('input')
    parent.appendChild(restored)

    await userEvent.click(restored)
    expect(focused.value).toBe(true)
  })
})
