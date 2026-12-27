import type { Note } from "@/lib/notes-db";

/*
 * Articles Hozaifa published elsewhere first, republished on /notes in their own words with the original date.
 * New notes are written at /admin/notes; only add an article here when it already lives on another site.
 */

export type Article = Omit<Note, "cover" | "minutes"> & { source: { name: string; url: string } };

export const ARTICLES: Article[] = [
  {
    slug: "data-splitting-training-validation-testing",
    title: "Understanding Data Splitting in Machine Learning: Training, Validation, and Testing",
    summary:
      "Machine Learning models are like students: they need proper education and evaluation. An introduction to the training, validation and testing sets, using a simple analogy involving apples.",
    tags: ["machine learning", "data science", "neural networks"],
    publishedAt: "2024-10-16T13:22:58.000Z",
    updatedAt: "2024-10-16T13:22:58.000Z",
    source: {
      name: "Medium",
      url: "https://medium.com/@hozaifa.dev/understanding-data-splitting-in-machine-learning-training-validation-and-testing-44354f012c88",
    },
    body: `Machine Learning models are like students — they need proper education and evaluation. To teach them well, we split the data into **three key sets: Training, Validation, and Testing**. Each serves a distinct purpose to ensure that our model learns correctly and performs well.

This post will introduce you to these sets using a simple analogy involving apples. So, let’s dive in!

## What are Training, Validation, and Testing Sets?

To train and evaluate a Machine Learning (ML) model effectively, we divide the dataset into three sets:

1. **Training Set:** Used to teach the model patterns.
2. **Validation Set:** Used during training to tune the model’s hyperparameters and prevent overfitting.
3. **Testing Set:** Used to evaluate how well the model performs on unseen data.

## A Fun Apple Analogy

Imagine you have **100 images** of red and green apples, and your goal is to build a model that can tell the difference between them. This is a **supervised learning** task (but we’ll save the deeper explanation of that for another post).

## Splitting the Data

We typically divide the dataset into **80% for training** and **20% for testing**. This means:

- **80 images** will be used for training and validation.
- **20 images** will be used for testing.

![100 images of red and green apples: 80 for training and validation, with some of them set aside for validation, and 20 kept apart for testing.](/notes/data-split.svg)

## Teaching the Model with Training Data

Think of training like teaching a kid to identify apples.

- You show him the first image: a red apple, and tell him, “This is red.”
- Next, you show him a green apple and say, “This is green.”

By going through **80 images** like this, your “kid” (model) learns to distinguish between red and green apples. **The more images you give him, the better he becomes at recognizing patterns.**

## What Happens During Testing?

Once the kid finishes learning, it’s time to test his skills.

- You give him the **remaining 20 images**, but this time, you **don’t tell him the answers**.
- He has to guess which apple is red and which is green.

The better his answers, the **higher his accuracy** will be! This is how we evaluate the performance of a Machine Learning model.

## What Is the Validation Set? (Pay Attention Here!)

Validation is a **crucial part of training**. Think of it as a way to fine-tune the kid’s understanding while he’s still learning.

- **Part of the training data** (from the 80 images) is set aside as the **validation set**.
- After each training round (called an **epoch**), the model checks how well it performs on the validation set.

This process helps us adjust the **hyperparameters** (the settings that control the model) to improve its performance.

## Why Do We Use a Validation Set?

The primary reason for having a validation set is to **prevent overfitting**. If the model becomes too good at identifying the apples from the training data, it might not perform well on **new apples** — just like a kid who only knows the apples you showed him and fails to recognize others. Validation helps avoid this issue by ensuring the model generalizes well.

## Final Testing: How Well Did the Model Learn?

Once training is complete, the model goes through a **final test**. It has to make predictions on the **20 test images**, which it has never seen before. This test provides an **unbiased evaluation** using metrics like:

- **Accuracy:** How many apples were correctly classified?
- **Precision:** How accurate were the red apple predictions?
- **Recall:** How many of the actual red apples were found?

In simple terms: **“How well does our kid perform?”**

![The model learns from the training set and checks itself on the validation set, adjusting the hyperparameters and repeating each epoch. Once training is complete, it takes one final test on unseen images.](/notes/train-validate-test.svg)

Further reading: [Train Test Validation Split: How To & Best Practices](https://www.v7labs.com/blog/train-validation-test-set)

## A Thought Experiment: What If We Introduce a Golden Apple?

Here’s a fun question to ponder. After completing the test with red and green apples, what happens if we give the model (or our kid) a **golden apple**?

Would he recognize it as something new? Or would he get confused and try to fit it into the “red” or “green” categories?

![A golden apple above two groups, red and green, with a question mark towards each: the model only knows two answers.](/notes/golden-apple.svg)

This is the challenge of **generalization** in Machine Learning, and it’s something we’ll explore in more depth in a future post. Stay tuned!

## Conclusion

In this post, we explored the **importance of splitting datasets** into **training, validation, and testing sets**. Using a simple analogy with apples, we saw how each part helps the model learn, improve, and evaluate its performance.

The key takeaway is that **the quality of your model depends on both the amount and the variety of the data**. And validation ensures that the model doesn’t just memorize but learns to generalize.

**By Hozaifa Mustafa**`,
  },
];
