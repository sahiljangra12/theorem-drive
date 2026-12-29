suppressMessages(library(jsonlite)); df <- read.csv("../datasets/scholarship-cutoff.csv")
suppressMessages(library(sandwich)); s <- df$score-60; f <- function(h){k <- pmax(0,1-abs(s)/h); i <- k>0; q <- data.frame(y=df$gpa[i],x=s[i],t=as.numeric(s[i]>=0),k=k[i]); m <- lm(y~t*x,q,weights=k); c(coef(m)[["t"]], sqrt(vcovHC(m,"HC1")["t","t"]))}
a <- f(10); b <- f(20); d <- f(40)
cat(toJSON(list(h10=a[1], se10=a[2], h20=b[1], se20=b[2], h40=d[1], se40=d[2], below=sum(s>= -5 & s<0), above=sum(s>=0 & s<5)), auto_unbox=TRUE, digits=8), "\n")
