# Kitchen Sync (id `kitchen`): plan

**Status (23 Dec 2026 NZ):** live with its go-live pull request, switched on for every class. A co-op game on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

## Where it comes from (licence)

Kitchen Sync by tylerbond13, **MIT** (copy in `shared/kitchen/LICENSE.txt`, credited in How to play). Only the idea and rules came over. Its pictures and soundboard clips were never used. Our chefs are a salt shaker (Salty) and a pepper shaker (Pepper), and the kitchens, food, sounds, music and paintings are our own. Keep the look away from Overcooked's: no human or animal chefs, no floating or moving kitchens, no onion king.

## The short version

- Two pupils, each on their own device, or one with a computer chef. If a friend's wifi drops, the computer cooks for them.
- **Tap a bench** and the chef walks there and uses it. Or arrows/WASD, Space to use, Z for zest.
- Tickets show the meal, what goes in it, and what to do with each thing. Fetch, chop, cook, put it on a plate, serve at the window, wash up.
- **30 kitchens** in five places (6 each), plus **Dinner Rush**: one kitchen against the clock where every meal adds time.
- Three stars a kitchen, by points. Stars win 9 hats and 6 kitchen tools (one is carried at a time).
- Late orders are only lost points and a lost streak. Nobody is ever out, and a go always runs its full time.
- An arrow shows what to do next: always in a pupil's first two kitchens, and after 6 seconds of standing about in any other.
- No typing to each other: set cheers only.

## Kitchens

| Place | Kitchen (stars at these points) | On the menu |
|---|---|---|
| Corner Café | 1. First Salads (320, 500, 670) | Garden salad |
| Corner Café | 2. Crunch Time (360, 550, 740) | Garden salad, Big salad |
| Corner Café | 3. Burger Time (440, 680, 910) | Burger |
| Corner Café | 4. Cheese, Please (470, 720, 960) | Burger, Cheeseburger |
| Corner Café | 5. Soup’s Up (320, 550, 780) | Tomato soup, Garden salad |
| Corner Café | 6. Café Party (390, 700, 1010) | Garden salad, Burger, Cheeseburger, Tomato soup |
| Snow Lodge | 7. Cocoa Cabin (220, 340, 450) | Hot chocolate |
| Snow Lodge | 8. Toastie Time (270, 440, 600) | Cheese toastie, Hot chocolate |
| Snow Lodge | 9. Stew Season (240, 370, 500) | Hearty stew |
| Snow Lodge | 10. The Long Bench (330, 560, 780) | Kūmara soup, Cheese toastie |
| Snow Lodge | 11. Snowed In (230, 390, 550) | Hot chocolate, Hearty stew |
| Snow Lodge | 12. Lodge Feast (130, 410, 690) | Hearty stew, Hot chocolate, Cheese toastie, Kūmara soup |
| Beach Shack | 13. Fruit Cups (300, 460, 610) | Fruit cup |
| Beach Shack | 14. Fish and Chips (430, 710, 990) | Fish and chips |
| Beach Shack | 15. Smoothie Surf (350, 550, 740) | Berry smoothie, Fruit cup |
| Beach Shack | 16. High Tide (440, 680, 910) | Fish and chips, Pineapple smoothie |
| Beach Shack | 17. Fish Burger Bay (400, 620, 830) | Fish burger, Berry smoothie |
| Beach Shack | 18. Beach Bash (350, 690, 1030) | Fish and chips, Fish burger, Berry smoothie, Fruit cup |
| Night Market | 19. Rice and Roll (550, 850, 1150) | Fish sushi |
| Night Market | 20. Belt Up (540, 900, 1260) | Fish sushi, Cucumber sushi |
| Night Market | 21. Pizza Night (330, 510, 680) | Cheese pizza |
| Night Market | 22. Round and Round (330, 500, 670) | Cheese pizza, Mushroom pizza |
| Night Market | 23. Street Food (500, 850, 1190) | Rice bowl, Fish sushi |
| Night Market | 24. Market Madness (300, 780, 1260) | Cheese pizza, Fish sushi, Rice bowl |
| Cake Palace | 25. Pancake Morning (340, 520, 700) | Pancakes |
| Cake Palace | 26. Chocolate Dream (380, 590, 790) | Chocolate cake |
| Cake Palace | 27. Carrot Top (310, 630, 950) | Carrot cake, Pancakes |
| Cake Palace | 28. Pavlova Party (400, 610, 820) | Pavlova |
| Cake Palace | 29. High Tea (270, 530, 780) | Chocolate cake, Carrot cake, Hot chocolate |
| Cake Palace | 30. Palace Banquet (320, 730, 1140) | Pavlova, Chocolate cake, Pancakes |

New ideas come in one at a time: chopping, frying, washing up, pots, food that burns (6), a wall down the middle to pass food over (7 on), the tide that covers the sand now and then (13 on), belts (19 on), mixers and ovens in a row (25 on).

## Who decides what

Each device walks its own chef and says where it is and which bench it used. The room owns the food, pans, plates, orders and points (`shared/kitchen/duo.ts`, `use.ts`). A bench only answers a chef who is standing by it.

## The computer chef (`shared/kitchen/chef.ts`)

It looks at the orders, what is on every bench and what its mate is doing, and picks the most useful next job. The same planner makes the pupil's arrow. `node scripts/kitchen-sim.mjs` plays every kitchen without a screen: with two computer chefs, and with one chef and a mate who stands still. One chef alone wins at least one star everywhere (checked in `duo.test.ts`), so nobody can be stuck with a mate who has gone.

## Maths

Before the start and halfway, both pupils answer two questions from their own ladder at the same time (30 seconds, up to 45). One right gives 2 zest, both right 3 (6 at most). Dinner Rush stops for questions every 8 meals, and right answers there also add time. The + beside the zest asks for an extra question any time while the mate keeps cooking. Zest is ten seconds of walking half as fast again and chopping twice as fast. A maths set (5 questions) gives 2 points and 1 more for each right answer, inside the daily cap.

## Days of new play

Three kitchens are open at first, then two new ones each NZ day once the open ones have a star (four on a Double Turns Day; on Unlimited today the next one is always open). Replays and Dinner Rush are free. That is about 15 school days for all 30.

## Class quests

Kitchen Day (finish 2 kitchens or rushes on 5 of 7 days) and Kitchen Week (10 in the week).

## Goals, trophy, boards

Ten achievements (Order Up, Two Chefs, Zesty, Hungry Crowd, Star Kitchen, Rush Hour, Regular Chef, Grand Feast, Kitchen Days, Head Chef) and the Golden Whisk Trophy (20 different days). Meals, stars, last kitchens and rushes only count in friends' matches, because the room vouches for those. Boards: kitchens finished, most stars, longest Dinner Rush, meals served (`board` in the save: keep those names).
