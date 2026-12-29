/-
  TheoremDrive formal proofs. Lean 4.20.0, core library only (no Mathlib).
  Check:  lean mathematics/formal-proofs/TheoremDrive.lean
  Each statement is an ordinary textbook fact. There is no `sorry` and no added axiom.
-/
namespace TheoremDrive

/-- Sum of f over 0, 1, ..., n-1. -/
def sumTo (f : Nat → Nat) : Nat → Nat
  | 0 => 0
  | n + 1 => sumTo f n + f n

/-- Gauss: 2(1 + 2 + ... + n) = n(n+1). -/
theorem gauss (n : Nat) : 2 * sumTo (fun i => i + 1) n = n * (n + 1) := by
  induction n with
  | zero => rfl
  | succ k ih =>
    simp only [sumTo, Nat.mul_add, ih]
    simp only [Nat.add_mul, Nat.mul_add, Nat.mul_one, Nat.one_mul]
    omega

/-- The first n odd numbers add to n². -/
theorem sum_odd (n : Nat) : sumTo (fun i => 2 * i + 1) n = n * n := by
  induction n with
  | zero => rfl
  | succ k ih =>
    simp only [sumTo, ih, Nat.add_mul, Nat.mul_add, Nat.mul_one, Nat.one_mul]
    omega

/-- Number of entries of a list that are at least a. -/
def countGe (a : Nat) : List Nat → Nat
  | [] => 0
  | x :: xs => (if a ≤ x then 1 else 0) + countGe a xs

/-- Markov's inequality for a finite list of natural numbers:
    a · #{i : xᵢ ≥ a} ≤ Σ xᵢ. Dividing by a·n gives the usual form for the empirical distribution. -/
theorem markov_list (a : Nat) (xs : List Nat) : a * countGe a xs ≤ xs.sum := by
  induction xs with
  | nil => simp [countGe]
  | cons x xs ih =>
    by_cases h : a ≤ x
    · simp only [countGe, h, if_true, List.sum_cons, Nat.mul_add, Nat.mul_one]; omega
    · simp only [countGe, h, if_false, List.sum_cons, Nat.zero_add]; omega

/-- Two-term Cauchy–Schwarz over the integers, from a sum of squares:
    (ac + bd)² + (ad − bc)² = (a² + b²)(c² + d²) (Lagrange's identity). -/
theorem lagrange (a b c d : Int) :
    (a*c + b*d)*(a*c + b*d) + (a*d - b*c)*(a*d - b*c) = (a*a + b*b)*(c*c + d*d) := by
  simp only [Int.add_mul, Int.mul_add, Int.sub_mul, Int.mul_sub]
  have h1 : a*c*(b*d) = a*d*(b*c) := by ac_rfl
  have h2 : b*d*(a*c) = b*c*(a*d) := by ac_rfl
  have h3 : a*c*(a*c) = a*a*(c*c) := by ac_rfl
  have h4 : b*d*(b*d) = b*b*(d*d) := by ac_rfl
  have h5 : a*d*(a*d) = a*a*(d*d) := by ac_rfl
  have h6 : b*c*(b*c) = b*b*(c*c) := by ac_rfl
  omega

theorem mul_self_nonneg (x : Int) : 0 ≤ x * x := by
  cases Int.le_total 0 x with
  | inl h => exact Int.mul_nonneg h h
  | inr h => exact Int.mul_nonneg_of_nonpos_of_nonpos h h

theorem cauchy_schwarz_two (a b c d : Int) :
    (a*c + b*d)*(a*c + b*d) ≤ (a*a + b*b)*(c*c + d*d) := by
  have h := lagrange a b c d
  have k := mul_self_nonneg (a*d - b*c)
  omega

/-- 2ab ≤ a² + b², the two-term mean inequality. -/
theorem two_mul_le (a b : Int) : 2 * (a * b) ≤ a * a + b * b := by
  have k := mul_self_nonneg (a - b)
  simp only [Int.sub_mul, Int.mul_sub] at k
  have h : b * a = a * b := Int.mul_comm b a
  omega

/-- De Morgan's laws, used whenever we take the complement of an event. -/
theorem de_morgan_or (p q : Prop) : ¬(p ∨ q) ↔ ¬p ∧ ¬q :=
  ⟨fun h => ⟨fun hp => h (Or.inl hp), fun hq => h (Or.inr hq)⟩, fun h k => k.elim h.1 h.2⟩

/-- A number whose square is even is even: the key step in the proof that √2 is irrational. -/
theorem even_of_even_sq (n : Nat) (h : (n * n) % 2 = 0) : n % 2 = 0 := by
  cases Nat.mod_two_eq_zero_or_one n with
  | inl h0 => exact h0
  | inr h1 => rw [Nat.mul_mod, h1] at h; omega

end TheoremDrive

#print axioms TheoremDrive.gauss
#print axioms TheoremDrive.sum_odd
#print axioms TheoremDrive.markov_list
#print axioms TheoremDrive.cauchy_schwarz_two
#print axioms TheoremDrive.two_mul_le
#print axioms TheoremDrive.de_morgan_or
#print axioms TheoremDrive.even_of_even_sq
