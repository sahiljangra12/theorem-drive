suppressMessages(library(jsonlite)); df <- read.csv("../datasets/penguins.csv")
d <- df[!is.na(df$bill_length_mm),]; a <- lm(bill_depth_mm~bill_length_mm,d); b <- lm(bill_depth_mm~bill_length_mm+species,d); i <- lm(bill_depth_mm~bill_length_mm*species,d)
cat(toJSON(list(pooled=coef(a)[[2]], within=coef(b)[[2]], se_within=summary(b)$coefficients[2,2], r2_pooled=summary(a)$r.squared, r2_within=summary(b)$r.squared, p_inter=anova(b,i)[2,"Pr(>F)"]), auto_unbox=TRUE, digits=8), "\n")
