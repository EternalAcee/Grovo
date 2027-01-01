export type Track = 'Money' | 'Investing';

type Teaching = readonly [heading: string, illustration: string, body: string];
type Question = readonly [prompt: string, choices: readonly string[], answer: number, explanation: string];
type Lesson = {
  id: string;
  track: Track;
  title: string;
  color: 'mint' | 'peach' | 'gold';
  teaching: readonly [Teaching, Teaching];
  quiz: Question;
};

type Entry = readonly [id: string, title: string, first: Teaching, second: Teaching, quiz: Question];

const money: Entry[] = [
  ['needs', 'Needs and wants',
    ['What do you need?', '🥪 💧', 'Needs are things you rely on to stay safe and well. Food, clean water, and a safe place to sleep are needs.'],
    ['What can wait?', '🎮 🎟️', 'A want is something you would enjoy. You can plan for a want after you set aside enough for your needs.'],
    ['You only have enough for lunch or a game. What should come first?', ['Buy the game', 'Buy lunch', 'Spend it all on a snack'], 1, 'Lunch comes first because food is a need. You can save for a game later.']],
  ['saving', 'Saving vs. spending',
    ['What happens when you spend?', '🛒 🪙', 'Spending means using money now to get something. Once you spend it, that money is no longer available for another choice.'],
    ['Give money a future job', '🫙 🎯', 'Saving means putting money aside for later. A little at a time can add up to something you could not buy today.'],
    ['Which choice is saving?', ['Putting $2 aside for a bike', 'Paying $2 for a snack', 'Buying a pencil for $2'], 0, 'Setting money aside for the bike keeps it available for later.']],
  ['budget', 'What is a budget?',
    ['Give each dollar a job', '📝 🪙', 'A budget is your plan for the money you have. Decide how much goes to spending now and how much goes to saving.'],
    ['Make the plan fit', '🎒 🧮', 'If you have $10, you could spend $6 on supplies and save $4. Your jobs add up to exactly $10.'],
    ['You have $10 and want to save $4. What can you spend?', ['$10', '$8', '$6'], 2, 'When you set aside $4 from $10, $6 is available for spending.']],
  ['goals', 'Set a saving goal',
    ['Name something you want', '🚲 🎯', 'A saving goal is more useful when you know what you want and how much it costs. Write both down.'],
    ['Break the goal into steps', '🐾 🪙', 'A $20 goal takes four weeks if you can save $5 each week. Checking in helps you see how close you are.'],
    ['What makes “save for a $20 book by June” a helpful goal?', ['It names the cost and a time to aim for', 'It makes the book free', 'It means you must buy it today'], 0, 'A price and a target date help you make a saving plan.']],
  ['allowance', 'Plan your allowance',
    ['Money on a schedule', '🗓️ 🪙', 'An allowance is money you might receive regularly from your family. You can decide what to do with it when it arrives.'],
    ['Decide before you spend', '🫙 🛍️', 'An allowance can have several jobs. You might keep a little for small purchases and save some for a bigger goal.'],
    ['Which is a plan for a $5 allowance?', ['Spend $7 immediately', 'Spend $3 and save $2', 'Assume you will get $10'], 1, 'Spending $3 and saving $2 uses exactly the $5 you have.']],
  ['compare', 'Compare prices',
    ['Look at the price and the size', '🏷️ 🔎', 'Two packs can have different prices and different amounts. To compare them, work out the price for one item.'],
    ['Find the price per item', '✏️ 🧮', 'A $4 pack with four pencils costs $1 per pencil. A $6 pack with twelve pencils costs 50 cents per pencil.'],
    ['Which pack costs less per pencil?', ['Four for $4', 'Both cost the same per pencil', 'Twelve for $6'], 2, 'Twelve for $6 costs 50 cents per pencil, less than $1 each.']],
  ['tradeoffs', 'Make a trade-off',
    ['Choosing uses up something', '⏳ 🪙', 'When you use your money on one thing, you might give up the chance to use it on something else. That is a trade-off.'],
    ['Think about your second choice', '📕 🍿', 'If $8 can buy a book or movie snacks, pick the one you would enjoy more. The one you skip is what you gave up.'],
    ['What do you give up if you choose the book?', ['The snacks you could have bought', 'More money than the book costs', 'The book you bought'], 0, 'The trade-off is the next choice you can no longer afford.']],
  ['wait', 'Pause before you buy',
    ['Spot an impulse', '⚡ 🛍️', 'An impulse purchase happens when you see something and buy it right away. Excitement can make it hard to compare choices.'],
    ['Give the decision some time', '⏰ 💭', 'Put the item on a list and check your budget. You can see if you still want it after a day or a week.'],
    ['What helps before buying something you suddenly want?', ['Buy it before you think', 'Wait and check your budget', 'Ignore the price'], 1, 'A pause gives you time to check whether the purchase fits your plans.']],
  ['emergency', 'Save for surprises',
    ['Some costs are unexpected', '🌧️ 🧰', 'Things can break or plans can change. Money saved for surprises gives you choices when something costs more than expected.'],
    ['Set a little aside', '🫙 ☂️', 'Keep surprise money separate from everyday spending. Start with an amount you can afford and add to it over time.'],
    ['What might surprise savings help with?', ['Buying things every day', 'Pretending prices never change', 'Fixing a bicycle tire that pops'], 2, 'A popped tire is an unexpected cost that savings can help cover.']],
  ['give', 'Make a giving plan',
    ['Choose something you care about', '💛 🌱', 'Giving can mean sharing your time or some of your money. Decide which people or causes you want to help.'],
    ['Fit giving into your budget', '📝 🤝', 'If you want to give money, decide on an amount that fits after your needs and goals. You can give a little or save up for later.'],
    ['How can you make room for giving?', ['Plan an amount that fits in your budget', 'Give the money you need for lunch', 'Promise money you do not have'], 0, 'A planned amount can support a cause while leaving enough for your other needs.']],
];

const investing: Entry[] = [
  ['company', 'What is a company?',
    ['Products and services', '🏪 📦', 'A company brings people together to make products or offer services. A bike shop might sell bicycles and repair them too.'],
    ['Revenue and costs', '🧾 🪙', 'Customers bring in money when they pay. A company uses some of that money for wages, supplies, and other costs.'],
    ['Which is a cost for a bike shop?', ['Money customers pay for repairs', 'The number of bikes on display', 'The price of parts the shop buys'], 2, 'The shop pays for parts, so they are a cost. Money from customers is revenue.']],
  ['stock', 'What is a stock?',
    ['Own a small piece', '🏢 🧩', 'A share of stock represents a small piece of ownership in a company. A company can have many shares.'],
    ['The value can change', '📈 ↕️', 'The price of a share can rise or fall. If it falls, the share can be worth less than you paid for it.'],
    ['What does one share of stock represent?', ['A small piece of ownership', 'A coupon for a free product', 'A guaranteed profit'], 0, 'A share is a small piece of ownership in a company.']],
  ['prices', 'Why prices move',
    ['Buyers and sellers', '🤝 🏷️', 'A stock price reflects what buyers and sellers agree to pay. If more people are willing to pay higher prices, the price can rise.'],
    ['New information changes opinions', '📰 💭', 'A new product or disappointing sales can change what people expect from a company. Different investors can react in different ways.'],
    ['What can move a stock price?', ['The same thing every day', 'Buyers and sellers reacting to news', 'A promise that it never falls'], 1, 'News can change the prices buyers and sellers are willing to accept.']],
  ['risk', 'Risk and reward',
    ['Returns can go both ways', '🚀 ⬇️', 'An investment can gain value or lose value. Risk is the chance that the outcome will be worse than you hoped.'],
    ['Think about possible losses', '🧠 ⚖️', 'Before practicing an investment, look at what might go well and what might go wrong. A bigger possible gain can come with a bigger possible loss.'],
    ['What does risk mean here?', ['Every investment becomes worth more', 'You can always get your money back', 'You could end up with less than you invested'], 2, 'The possibility of losing value is part of investing risk.']],
  ['diversify', 'Spread out risk',
    ['One basket or several?', '🧺 🥚', 'Putting all your money into one company ties your results to that one company. If it struggles, there is nothing else in your portfolio to balance it out.'],
    ['Choose different investments', '🧺 🧺', 'Diversifying means spreading money across different investments. It can reduce how much one company affects your results, even though losses are still possible.'],
    ['Which is an example of diversification?', ['Buying shares in different types of companies', 'Buying more of one stock', 'Checking one stock price every hour'], 0, 'Holding different investments spreads your exposure to any single company.']],
  ['funds', 'What is a fund?',
    ['A basket of investments', '🧺 📊', 'A fund pools money to buy a group of investments. Owning part of a fund can give you exposure to many companies at once.'],
    ['Look inside the basket', '🔍 📦', 'Different funds hold different investments and can charge fees. A fund can still lose value when its investments fall.'],
    ['What should you check about a fund?', ['Only the logo', 'What it holds and what it charges', 'Whether its price always rises'], 1, 'The holdings and fees help you understand what you would own and what it costs.']],
  ['timeline', 'Think long term',
    ['When will you need your money?', '🗓️ 🎯', 'The time until you need your money matters. Stocks can fall in the short term, so money you need soon may call for a different plan.'],
    ['A longer plan can change the picture', '🌱 🌳', 'More time can give an investment a chance to recover from a drop. A recovery is never guaranteed.'],
    ['Which money has the shortest time to recover from a price drop?', ['Money you need next week', 'Money you need in five years', 'Money you need in ten years'], 0, 'Next week gives you the least time to wait for prices to recover.']],
  ['research', 'Research a company',
    ['Start with simple questions', '🔎 🏬', 'Find out what a company sells, who its customers are, and who else offers something similar. What might help or hurt it?'],
    ['Check the source', '📚 🧠', 'Look for more than one reliable source before you decide. A popular video might leave out important facts.'],
    ['Which is the strongest next step after hearing a stock tip?', ['Buy before checking', 'Assume the tip is a guarantee', 'Read reliable information about the company'], 2, 'Checking reliable sources helps you judge the tip for yourself.']],
  ['fees', 'Spot investing fees',
    ['Why fees matter', '🧾 🪙', 'Some investments or services charge a fee. The money you pay in fees reduces the amount you keep.'],
    ['Compare the dollars', '🔍 🧮', 'If two services do the same job, paying a $2 fee instead of a $1 fee costs an extra dollar each time. Small differences can add up.'],
    ['You earn $5 and pay a $1 fee. What do you keep?', ['$6', '$4', '$5'], 1, 'After the $1 fee, $4 of the $5 is left.']],
  ['plan', 'Build a practice plan',
    ['Write down your idea', '📝 🎯', 'Before trying an investment, write down what you expect, how much virtual money you can use, and what could go wrong.'],
    ['Review what happened', '📔 📈', 'Look at your results later and compare them with your original reason. You can learn something whether the practice investment goes up or down.'],
    ['What is worth reviewing after a practice investment?', ['Your original reason and what actually happened', 'Only the company logo', 'Whether someone else made more'], 0, 'Comparing your reason with the result helps you learn and improve your choices.']],
];

export const tracks: Track[] = ['Money', 'Investing'];
const colors = ['mint', 'peach', 'gold'] as const;

export const lessons: Lesson[] = [money, investing].flatMap((entries, index) =>
  entries.map(([id, title, first, second, quiz], order) => ({
    id, title, track: tracks[index], teaching: [first, second], quiz, color: colors[(order + index) % colors.length],
  })),
);

export type { Lesson };
