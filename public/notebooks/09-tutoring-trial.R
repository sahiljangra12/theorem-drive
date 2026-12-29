suppressMessages(library(jsonlite)); df <- read.csv("../datasets/tutoring-trial.csv")
suppressMessages(library(sandwich)); a <- lm(posttest~tutoring,df); b <- lm(posttest~tutoring+pretest+factor(school),df); s <- function(m) sqrt(vcovHC(m,"HC2")["tutoring","tutoring"])
cat(toJSON(list(raw=coef(a)[[2]], se_raw=s(a), adj=coef(b)[[2]], se_adj=s(b), variance_ratio=(s(a)/s(b))^2), auto_unbox=TRUE, digits=8), "\n")
