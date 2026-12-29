# Independent reference values from base R, pwr, sandwich, lmtest. Reads only the raw inputs from python.json.
suppressMessages({library(jsonlite); library(pwr); library(sandwich); library(lmtest)})
a <- commandArgs(FALSE); here <- dirname(sub("--file=", "", a[grep("--file=", a)])); fx <- file.path(here, "..", "fixtures")
P <- fromJSON(file.path(fx, "python.json"), simplifyVector = TRUE); i <- P$inf; X <- P$reg$X; y <- P$reg$y
w <- t.test(i$a, i$c); p <- t.test(i$a, i$b, paired = TRUE); an <- anova(lm(c(i$a, i$b, i$c) ~ factor(rep(1:3, c(length(i$a), length(i$b), length(i$c)))))); ct <- cor.test(i$a, i$b); ch <- suppressWarnings(chisq.test(i$tab, correct = FALSE))
m <- lm(y ~ X[, 2] + X[, 3] + X[, 4]); s <- summary(m); g <- glm(P$glm$yb ~ X[, 2] + X[, 3], family = binomial, control = list(epsilon = 1e-14)); q <- glm(P$glm$yp ~ X[, 2] + X[, 3], family = poisson, control = list(epsilon = 1e-14))
Xd <- cbind(X[, 2:3], X[, 2] + X[, 3]); md <- lm(y ~ Xd)
u <- c(.001, .025, .5, .975, .999)
out <- list(meta = list(R = R.version.string, pwr = as.character(packageVersion("pwr"))), welch = c(w$statistic, w$parameter, w$p.value, w$conf.int), paired = c(p$statistic, p$parameter, p$p.value, p$conf.int), anova = c(an$F[1], an$`Pr(>F)`[1]), cor = c(ct$estimate, ct$p.value, ct$conf.int), chi2 = c(ch$statistic, ch$parameter, ch$p.value),
 beta = coef(m), se = s$coefficients[, 2], p = s$coefficients[, 4], hc3 = sqrt(diag(vcovHC(m, "HC3"))), cook = cooks.distance(m), lev = hatvalues(m), bp = unname(bptest(m)$statistic), dw = unname(dwtest(m)$statistic), aic = AIC(m), r2 = s$r.squared,
 logit = list(b = coef(g), se = sqrt(diag(vcov(g))), dev = deviance(g)), pois = list(b = coef(q), se = sqrt(diag(vcov(q))), dev = deviance(q)), deficient = list(fitted = fitted(md), rank = md$rank, sigma = summary(md)$sigma, naCount = sum(is.na(coef(md)))),
 power = apply(P$power, 1, function(r) pwr.t2n.test(n1 = r["n1"], n2 = r["n2"], d = r["d"], sig.level = r["alpha"])$power), holm = p.adjust(i$ps, "holm"), bh = p.adjust(i$ps, "BH"), by = p.adjust(i$ps, "BY"),
 u = u, q = list(t4 = qt(u, 4), chi5 = qchisq(u, 5), f = qf(u, 4, 20), gamma = qgamma(u, .3, scale = 2), beta = qbeta(u, .4, .7), nb = qnbinom(u, 5, .4), hyper = qhyper(u, 24, 36, 15), weib = qweibull(u, 1.8, 2)))
write_json(lapply(out, function(v) if (is.list(v)) lapply(v, unname) else unname(v)), file.path(fx, "r.json"), digits = NA, auto_unbox = TRUE); cat("wrote r.json\n")
