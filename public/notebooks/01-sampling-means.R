suppressMessages(library(jsonlite)); set.seed(1)
m <- function(n) rowMeans(matrix(rexp(20000*n), 20000)); a <- m(10); b <- m(250)
sk <- function(x) mean((x-mean(x))^3)/mean((x-mean(x))^2)^1.5
cat(toJSON(list(sd10=sd(a), sd250=sd(b), skew10=sk(a)), auto_unbox=TRUE, digits=8), "\n")
