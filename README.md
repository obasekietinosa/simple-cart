# simple cart

a cart module implementation in typescript

## how to run

`npm install` to install dependencies

code can be exercised via the unit tests
`npm run test` to run them

## time taken

a little over an hour (although I didn't explicitly time it)

## notes

### domain model

modelled as typescript types, you can imagine these types e.g products and discounts converted to and from these at the module boundary.

some interesting decisions/assumptions on the models:

- on the product model, price is represented as minor units of the currency, this gives us more precision when performing arithmetic operations.
- the system is also assumed to be single currency. if supporting multiple currencies i would recommend changing how currency is modelled and passed through the module.
- the single currency assumption means the minor units are explicitly modelled against an exponent 2 currency (like the naira or dollar). other currencies may have a different exponent for its minor units.

- discount is modelled as an object with a single `value` property. i had originally planned to have a `type` field but dropped it since it was extra code for no benefit since i've assumed we only support percentage discounts. The model can be extended if we choose to support other discount types.
- discount is added as a field to the product as well as the cart as a whole. this allows us satisfy the requirement of having product level discounts as well as cart level ones applying to all products.

- the cart item holds a reference to the product and its from that reference that prices and totals are computed. we can probably argue that it should hold the fields from the product it cares about directly rather than via this reference.

### calculations and rounding

as mentioned above, i tried to reduce the amount of floating point arithmetic we had to do by switching to minor units for the monetary values, while writing this, i realise the same probably applies to my usage of decimals in the discounts (but i'll leave that for a future refactor as i've already spent the maximum recommended time on this).

the floating point issues in the calculations become more of an issue the more transactions you have, but one way we could help with addressing them is changing the rounding we do from standard rounding up for .5 to instead use banker's rounding which should offset the upward bias that comes with rounding up. I had infact implemented this, but then removed it when I realised it would fail the example mentioned in the spec (the 19.50 jacket discounted 25%).

another interesting decision i made was where to put the rounding after applying the discounts. there were three options i could see:

- round up on the unit (i.e jacket)
- round up on the line item (i.e 2x jacket)
- round up on the cart (ie 2x jacket + 1x shoe etc)

each of those provide us different tradeoffs for accuracy and what we display to users. I ultimately applied it on the unit so that we could show unit prices to users in the cart and still have them add up to the total. In a different scenario, we might have different constraints or requirements.

### paradigm

i've gone for a functional paradigm because that's my preferred way to write typescript. an OOP approach would probably also work well here. however, one side effect of doing a functional style is that i've had to take care not to mutate objects. it might have been easier to reach for an immutable type to help with enforcing that e.g immer or even using clone-deep from lodash or es-toolkit, but i ultimately decided against having too many dependencies here (see more in the dependencies section of the notes).

i've also gone for throwing errors in a few places, the hope is to keep the api of this module consistent and allow callers react to unexpected states more robustly, e.g depending on the consumer, attempting to delete a non-existent item from the cart could be handled differently.

### dependencies

i prefer not to add dependencies unless they provide very clear, very undeniable benefit. recent supply chain attacks make this a sensible strategy by itself, as well as considerations like bundle/application size. of course there's tradeoffs to be considered especially if it is in something not core to the application or the experience, so always worth consideration, but in this case i decided against adding too many.

some dependencies i considered:

- dinerojs: dinero makes working with monetary values in js/ts less painful, automatically handling exponents and scaling. ultimately decided against, but could be useful if we for example decide to support multiple currencies.
- es-toolkit: typescript-first port of lodash, with utility functions for all sorts of cool things. i specifically would have used it for `cloneDeep`, but decided to do the copying myself via spread operators. In production, might have gone for this instead.
